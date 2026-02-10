import os
import uuid
import time
import zlib
import json
import datetime
from pathlib import Path
from typing import List, Dict
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from qdrant_client.http.models import PointStruct, Filter, FieldCondition, MatchValue
from qdrant_client.http import models as qmodels
from qdrant_client.http import models as qm

from .config import settings
from .storage import *
from .llm_ollama import ollama_chat, ollama_chat_stream, ollama_list_models
from .embeddings_hf import embed_text
from .vdb import get_client, ensure_collection, COLLECTION
from .hybrid_search import bm25_rank
from .doc_preprocessing import preprocess_document
from .prompt import build_prompt


app = FastAPI(title="Personal Memo RAG Chatbot")
# ✅ CORS 허용 (프론트 개발서버에서 호출 가능하게)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite 기본
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],   # OPTIONS 포함 전부 허용
    allow_headers=["*"],
)
ensure_dirs()


# -----------------------
# 요청/응답 스키마
# -----------------------
class UserReq(BaseModel):
    user_id: str

class UserRes(BaseModel):
    status: str
    user_id: str

class RegisterMemoReq(BaseModel): 
    user_id: str
    file_id: str
    title: str | None = None

class DeleteMemoReq(BaseModel):
    user_id: str
    file_id: str  # point id (= "{file_id}_{chunk_index}")

class ChatReq(BaseModel):
    user_id: str
    chat_id: str
    message: str # 사용자 질문
    top_k: int = 5

class ChatSelectModelReq(BaseModel):
    chat_id: str
    model: str

class ChatDeleteReq(BaseModel):
    chat_id: str  # 예: "demo_room1" 또는 "user123_room1_chat" 등 (프로젝트 규칙에 맞게)

class ChatDeleteRes(BaseModel):
    ok: bool
    chat_id: str

class ChatGetInstructionReq(BaseModel):
    chat_id: str

class ChatGetInstructionRes(BaseModel):
    ok: bool
    chat_id: str
    chat_instruction: str

class ChatSetInstructionReq(BaseModel):
    chat_id: str
    chat_instruction: str

class ChatSetInstructionRes(BaseModel):
    ok: bool
    chat_id: str
    chat_instruction: str

# -----------------------
# API
# -----------------------
@app.post("/user/register", response_model=UserRes)
def user_register(req: UserReq):
    user_id = req.user_id.strip()
    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="⛔ user_id는 빈 값일 수 없습니다."
        )

    # TODO: 실제 등록 로직(폴더 생성/DB upsert 등)
    result = register_user(user_id)
    if result:
        return {"status": "ok", "user_id": user_id}
    else: 
        raise HTTPException(
            status_code=409,
            detail=f"⛔ 중복 ID가 존재합니다."
        )

@app.post("/user/exists", response_model=UserRes)
def user_exists(req: UserReq):
    user_id = req.user_id.strip()
    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="⛔ user_id는 빈 값일 수 없습니다."
        )

    # TODO: 실제 확인 로직
    result = check_user_exists(user_id)
    if result:
        return {"status": "ok", "user_id": user_id}
    else: 
        raise HTTPException(
            status_code=404,
            detail=f"⛔ 등록되지 않은 사용자입니다."
        )
        

@app.post("/memo/upload")
async def upload_file(user_id, file: UploadFile = File(...)):
    num_uploaded = increase_idx(user_id, "num_uploaded")
    file_id = f"{user_id}_{num_uploaded}_{file.filename}"

    save_path = os.path.join(settings.UPLOAD_DIR, file_id)
    with open(save_path, "wb") as f:
        f.write(await file.read())
    return {"file_id": file_id, "filename": file.filename, "path": save_path}

@app.post("/memo/register")
def register_memo(req: RegisterMemoReq):
    t0 = time.time()
    try:
        print("[/register] start", req.file_id, req.user_id, req.title, flush=True)

        # 파일 찾기
        # target = None # 파일 경로
        file_path = os.path.join(settings.UPLOAD_DIR, req.file_id)
        title = req.title or os.path.basename(file_path) # 파일 제목
        # for name in os.listdir(settings.UPLOAD_DIR):
        #     if name.startswith(req.file_id + "_"):
        #         target = os.path.join(settings.UPLOAD_DIR, name)
        #         break
        if not Path(file_path).exists():
            return {"ok": False, "error": "file_id not found"}

        # 문서 로드 -> 청크 분리(토큰 수 기준)
        chunks = preprocess_document(file_path=file_path)
        print(f"[/register] chunks={len(chunks)}", flush=True)
        print(f"[/register] 예시 청크: \n{chunks[0][:30]}, \n{chunks[-1][:30]}", flush=True)
        if not chunks:
            return {"ok": False, "error": "empty document"}

        # 임베딩 모델/첫 임베딩
        print("[/register] embedding first chunk...", flush=True)
        first_emb = embed_text(chunks[0])
        print(f"[/register] first_emb_dim={len(first_emb)}", flush=True)

        # 컬렉션 생성/확인
        print("[/register] ensure_collection...", flush=True)
        ensure_collection(req.user_id, vector_size=len(first_emb))

        client = get_client()

        # ⚠️ 여기도 점검 필요: COLLECTION 오타/값
        cname = COLLECTION
        print("[/register] upsert to:", cname, flush=True)

        points = []
        memo_ids = []

        # file_id를 기반으로 안정적인 정수 prefix 생성 (항상 동일하게)
        base = zlib.crc32(req.file_id.encode("utf-8"))  # 0 ~ 2^32-1

        for i, chunk in enumerate(chunks):
            if i % 20 == 0:
                print(f"[/register] embedding chunk {i}/{len(chunks)}", flush=True)
            emb = first_emb if i == 0 else embed_text(chunk)
            memo_id = f"{req.file_id}_{i}"
            point_id = base * 100000 + i   # file당 최대 100000 chunk까지 안전(원하면 더 키워도 됨)
            points.append(
                PointStruct(
                    id=point_id,
                    vector=emb,
                    payload={
                        "user_id": req.user_id,
                        "file_id": req.file_id,
                        "file_title": title,
                        "file_path": file_path,
                        "chunk_idx": i,
                        "text": chunk,
                        "created_at": datetime.now(),
                    },
                )
            )
            memo_ids.append(memo_id)

        print(f"[/register] upsert points={len(points)} ...", flush=True)
        client.upsert(collection_name=cname, points=points)

        print(f"[/register] done in {time.time()-t0:.2f}s", flush=True)
        return {"ok": True, "stored_chunks": len(memo_ids), "memo_ids": memo_ids}

    except Exception as e:
        import traceback
        print("[/register] ERROR:", repr(e), flush=True)
        print(traceback.format_exc(), flush=True)

        # qdrant-client UnexpectedResponse 상세
        status = getattr(e, "status_code", None)
        content = getattr(e, "content", None)
        if content is not None:
            try:
                content = content.decode("utf-8", errors="ignore")
            except Exception:
                pass

        print("[/register] status_code:", status, flush=True)
        print("[/register] content:", content, flush=True)

        return {"ok": False, "error": repr(e), "status_code": status, "content": content}

@app.get("/memo/list")
def list_memos(user_id: str, limit: int = 50):
    """
    Qdrant에서 스크롤로 payload 일부를 가져와 file_id 단위로 간단 묶기
    - 실서비스면 SQLite 메타DB로 '파일 단위' 목록을 별도로 관리 추천
    """
    client = get_client()
    cname = COLLECTION
    # 컬렉션이 없으면 빈 목록
    existing = [c.name for c in client.get_collections().collections]
    if cname not in existing:
        return {"items": []}
    
    # ✅ user_id 필터 적용
    flt = qmodels.Filter(
        must=[
            qmodels.FieldCondition(
                key="user_id",
                match=qmodels.MatchValue(value=user_id),
            )
        ]
    )

    # scroll로 points payload 가져오기
    points, _next = client.scroll(
        collection_name=cname,
        scroll_filter=flt,
        limit=limit,
        with_payload=True,
        with_vectors=False,
    )

    seen = {}
    for p in points:
        md = p.payload or {}
        file_id = md.get("file_id", "unknown")
        if file_id not in seen:
            seen[file_id] = {
                "file_id": file_id,
                "title": md.get("file_title", ""),
                "sample_memo_id": str(p.id),
            }
    print(f"[/memo/list] {list(seen.values())}")
    return {"items": list(seen.values())}

@app.post("/memo/delete")
def delete_memo(req: DeleteMemoReq):
    """
    ✅ 1) Qdrant에서 payload(file_id, user_id)로 삭제
    ✅ 2) data/uploads 에서 {file_id}_* 파일 삭제
    """
    client = get_client()
    cname = COLLECTION
    UPLOAD_DIR = Path(settings.UPLOAD_DIR)

    # 1) Qdrant 삭제 (payload filter)
    try:
        flt = qm.Filter(
            must=[
                qm.FieldCondition(key="user_id", match=qm.MatchValue(value=req.user_id)),
                qm.FieldCondition(key="file_id", match=qm.MatchValue(value=req.file_id)),
            ]
        )
        client.delete(
            collection_name=cname,
            points_selector=qm.FilterSelector(filter=flt),
            wait=True,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"qdrant delete failed: {str(e)}")

    # 2) uploads 파일 삭제 (file_id로 시작하는 파일들)
    deleted_files = 0
    print(f"[/memo/delete] {req.file_id}")
    
    try:
        target = (UPLOAD_DIR / req.file_id)
        if target.exists() and target.is_file():
            target.unlink()
            deleted_files = 1
        else:
            deleted_files = 0
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"file delete failed: {str(e)}")

    return {"ok": True, "deleted_files": deleted_files}

@app.post("/chat")
def chat(req: ChatReq):
    """
    1) Qdrant vector search
    2) BM25 재랭크로 하이브리드 흉내(semantic 후보군 -> keyword로 재정렬)
    3) 최근 5턴 + 지침/프로필 + 검색결과로 프롬프트 생성
    4) Ollama generate
    5) 대화 이력 JSON 누적 저장
    """
    client = get_client()
    cname = COLLECTION

    # 컬렉션 없으면 검색 결과 없이 진행
    existing = [c.name for c in client.get_collections().collections]
    has_col = cname in existing

    docs = []
    if has_col:
        print(f"[/chat] {req.message}")
        q_emb = embed_text(req.message)

        flt = qmodels.Filter(
            must=[qmodels.FieldCondition(key="user_id", match=qmodels.MatchValue(value=req.user_id))]
        )

        # 넉넉히 후보를 뽑아서 BM25로 재정렬
        candidates = client.search(
            collection_name=cname,
            query_vector=q_emb,
            query_filter=flt,
            limit=max(req.top_k * 3, 10),
            with_payload=True,
        )

        # payload에 "text"로 저장해둔 chunk를 꺼냄
        docs = [(c.payload or {}).get("text", "") for c in candidates]
        docs = [d for d in docs if d.strip()]

    if docs:
        top_idx = bm25_rank(req.message, docs, top_k=req.top_k)
        picked = [docs[i] for i in top_idx]
    else:
        picked = []

    history = load_chat_history(req.chat_id)
    prompt = build_prompt(
        chat_id=req.chat_id,
        user_msg=req.message,
        retrieved_chunks=picked,
        recent_turns=history
    )
    meta = load_chat_meta(req.chat_id)
    use_model = meta.get("use_model", settings.OLLAMA_CHAT_MODEL)

    append_chat(req.chat_id, "user", req.message)
    answer = ollama_chat(prompt, use_model)
    append_chat(req.chat_id, "assistant", answer)

    return {"answer": answer, "retrieved": picked}

@app.post("/chat_stream")
def chat_stream(req: ChatReq):
    """
    /chat 과 동일한 로직인데, 답변을 스트리밍으로 반환
    - 프론트는 수신 chunk를 그대로 화면에 이어붙임
    """
    client = get_client()
    cname = COLLECTION

    existing = [c.name for c in client.get_collections().collections]
    has_col = cname in existing

    docs = []
    if has_col:
        print(f"[/chat_stream] {req.message}")
        q_emb = embed_text(req.message)
        flt = qmodels.Filter(
            must=[qmodels.FieldCondition(key="user_id", match=qmodels.MatchValue(value=req.user_id))]
        )
        candidates = client.search(
            collection_name=cname,
            query_vector=q_emb,
            query_filter=flt,
            limit=max(req.top_k * 3, 10),
            with_payload=True,
        )
        docs = [(c.payload or {}).get("text", "") for c in candidates]
        docs = [d for d in docs if d.strip()]

    if docs:
        top_idx = bm25_rank(req.message, docs, top_k=req.top_k)
        picked = [docs[i] for i in top_idx]
    else:
        picked = []

    history = load_chat_history(req.chat_id)
    chat_instruction = get_chat_instruction(req.chat_id)
    prompt = build_prompt(
        chat_id=req.chat_id,
        user_msg=req.message,
        retrieved_chunks=picked, # top_k=5개의 관련 청크
        recent_turns=history, # 최근 대화 이력
        chat_instruction = chat_instruction # 채팅방 지침
    )
    meta = load_chat_meta(req.chat_id)
    use_model = meta.get("use_model", settings.OLLAMA_CHAT_MODEL)

    # 대화 저장(사용자)
    append_chat(req.chat_id, "user", req.message)

    def gen():
      full = ""
      for delta in ollama_chat_stream(prompt, use_model):
          full += delta
          yield delta
      # 스트림 끝나면 최종 답을 저장
      append_chat(req.chat_id, "assistant", full)

    return StreamingResponse(gen(), media_type="text/plain; charset=utf-8")

@app.post("/chat/create")
async def create_chat(user_id):
    num_chats = increase_idx(user_id, "num_chats")
    chat_id = f"{user_id}_{num_chats}_chat"
    result = create_chats(chat_id)
    if result:
        return {"status": "ok", "chat_id": chat_id}
    else: 
        raise HTTPException(
            status_code=409,
            detail=f"⛔ 채팅방 생성에 실패했습니다."
        )

@app.post("/chat/list")
async def list_chats(user_id: str) -> List[Dict]:
    chats = []

    # ✅ user_id로 시작하는 chat 파일만 검색
    for path in Path(settings.CHAT_DIR).glob(f"{user_id}_*_chat.json"):
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
                chats.append({
                    "chat_id": path.stem,  # 파일명 기반 chat_id
                    # "data": data
                })
        except Exception as e:
            print(f"[WARN] failed to read {path.name}: {e}")

    return chats

@app.post("/chat/load_conversation")
def load_conversation(chat_id: str):
    """
    ✅ 하나의 채팅방 대화이력 로드
    - 채팅방 클릭 시 호출
    - 저장된 JSON 파일을 읽어서 conversation 그대로 반환
    """
    CHAT_FILE = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))

    # ✅ 파일 없으면 빈 대화로
    if not CHAT_FILE.exists():
        raise HTTPException(
            status_code=409,
            detail=f"⛔ 채팅방이 존재하지 않습니다."
        )

    try:
        with open(CHAT_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)

        # ✅ 기대 형태: 리스트(list)여야 함
        if not isinstance(data, list):
            return {
                "status": "error",
                "chat_id": chat_id,
                "conversation": []
            }

        return {
            "status": "ok",
            "chat_id": chat_id,
            "conversation": data
        }

    except Exception as e:
        # ✅ 파일 깨짐/JSON 파싱 실패 대비
        print(f"[WARN] load_conversation failed: {CHAT_FILE} err={e}")
        return {
            "status": "error",
            "chat_id": chat_id,
            "conversation": []
        }

@app.get("/models")
def get_models():
    """
    프론트 드롭다운에 뿌릴 모델 목록 + 현재 선택된 모델
    """
    available = ollama_list_models()
    print(f"[/models]: {available}")
    return {
        "current": settings.OLLAMA_CHAT_MODEL,
        "available": available,
    }

@app.post("/chat/model/select")
def select_chat_model(req: ChatSelectModelReq):
    print(f"[/chat/model/select]: start")
    available = ollama_list_models()
    if req.model not in available:
        raise HTTPException(status_code=400, detail="model not available")
    print(f"[/chat/model/select]: req - {req}")
    ok = set_chat_model_in_file(req.chat_id, req.model)
    if not ok:
        raise HTTPException(status_code=404, detail="chat not found")

    return {"ok": True, "chat_id": req.chat_id, "model": req.model}

@app.post("/chat/delete", response_model=ChatDeleteRes)
def delete_chat(req: ChatDeleteReq):
    print(f"[/chat/delete] start - chat_id={req.chat_id}")

    try:
        ok = delete_chat_file(req.chat_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not ok:
        raise HTTPException(status_code=404, detail="chat not found")

    return ChatDeleteRes(ok=True, chat_id=req.chat_id)

@app.post("/chat/instruction/get", response_model=ChatGetInstructionRes)
def chat_instruction_get(req: ChatGetInstructionReq):
    print(f"[/chat/instruction/get] chat_id={req.chat_id}")
    try:
        instr = get_chat_instruction(req.chat_id)
        return ChatGetInstructionRes(ok=True, chat_id=req.chat_id, chat_instruction=instr)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="chat not found")

@app.post("/chat/instruction/set", response_model=ChatSetInstructionRes)
def chat_instruction_set(req: ChatSetInstructionReq):
    print(f"[/chat/instruction/set] chat_id={req.chat_id}")
    try:
        instr = set_chat_instruction(req.chat_id, req.chat_instruction or "")
        return ChatSetInstructionRes(ok=True, chat_id=req.chat_id, chat_instruction=instr)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="chat not found")