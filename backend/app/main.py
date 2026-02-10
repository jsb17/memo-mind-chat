import os
import uuid
import time
import zlib
import json
import datetime
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from qdrant_client.http.models import PointStruct, Filter, FieldCondition, MatchValue

from .config import settings, get_chat_model, set_chat_model
from .storage import ensure_dirs, append_chat, load_chat_history, register_user, increase_num_uploaded, check_user_exists
from .llm_ollama import ollama_chat, ollama_chat_stream, ollama_list_models
from .embeddings_hf import embed_text
from .vdb import get_client, ensure_collection, COLLETION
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

settings.CURRENT_USER_ID = 'sebbang'
print(f'⛔ {settings.CURRENT_USER_ID}')

# -----------------------
# 요청/응답 스키마
# -----------------------
class UserRegisterReq(BaseModel): # 사용자 등록 요청
    user_id: str

class UserRegisterRes(BaseModel): # 사용자 등록 결과
    status: str
    user_id: str

class UserExistsReq(BaseModel): 
    user_id: str

class UserExistsRes(BaseModel): 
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
    message: str
    top_k: int = 5

class SelectModelReq(BaseModel):
    model: str

# -----------------------
# API
# -----------------------
@app.post("/user/register", response_model=UserRegisterRes)
def user_register(req: UserRegisterReq):
    # ✅ 여기서 "등록"이란: user_id를 시스템에서 쓸 수 있게 보장해주는 단계
    # 예: 서버 디스크에 사용자 폴더 생성, DB에 유저 레코드 생성 등

    user_id = req.user_id.strip()
    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="user_id는 빈 값일 수 없습니다."
        )

    # TODO: 실제 등록 로직(폴더 생성/DB upsert 등)
    result = register_user(user_id)
    if result:
        return {"status": "ok", "user_id": user_id}
    else: 
        raise HTTPException(
            status_code=409,
            detail=f"중복 ID가 존재합니다."
        )

@app.post("/user/exists", response_model=UserExistsRes)
def user_exists(req: UserExistsReq):
    """
    ✅ 로그인 검증용:
    - users.json에 user_id가 존재하면 exists=True
    """
    user_id = req.user_id.strip()
    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="user_id는 빈 값일 수 없습니다."
        )

    # TODO: 실제 확인 로직
    result = check_user_exists(user_id)
    if result:
        return {"status": "ok", "user_id": user_id}
    else: 
        raise HTTPException(
            status_code=404,
            detail=f"등록되지 않은 사용자입니다."
        )
        
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    user_id = settings.CURRENT_USER_ID
    num_uploaded = increase_num_uploaded(user_id)
    file_id = f"{user_id}_{num_uploaded}_{file.filename}"

    save_path = os.path.join(settings.UPLOAD_DIR, file_id)
    with open(save_path, "wb") as f:
        f.write(await file.read())
    return {"file_id": file_id, "filename": file.filename, "path": save_path}

@app.post("/register")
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

        # ⚠️ 여기도 점검 필요: COLLETION 오타/값
        cname = COLLETION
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
                        "user_id": settings.CURRENT_USER_ID,
                        "file_id": req.file_id,
                        "file_title": title,
                        "file_path": file_path,
                        "chunk_idx": i,
                        "text": chunk,
                        "created_at": datetime.datetime.now(),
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

@app.post("/delete_memo")
def delete_memo(req: DeleteMemoReq):
    """
    Qdrant point 삭제
    """
    client = get_client()
    cname = COLLETION

    client.delete(collection_name=cname, points_selector=[req.memo_id])
    return {"ok": True}

@app.get("/list_memos")
def list_memos(user_id: str, limit: int = 50):
    """
    Qdrant에서 스크롤로 payload 일부를 가져와 file_id 단위로 간단 묶기
    - 실서비스면 SQLite 메타DB로 '파일 단위' 목록을 별도로 관리 추천
    """
    client = get_client()
    cname = COLLETION
    # 컬렉션이 없으면 빈 목록
    existing = [c.name for c in client.get_collections().collections]
    if cname not in existing:
        return {"items": []}

    # scroll로 points payload 가져오기
    points, _next = client.scroll(
        collection_name=cname,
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
                "title": md.get("title", ""),
                "sample_memo_id": str(p.id),
            }

    return {"items": list(seen.values())}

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
    cname = COLLETION

    # 컬렉션 없으면 검색 결과 없이 진행
    existing = [c.name for c in client.get_collections().collections]
    has_col = cname in existing

    docs = []
    if has_col:
        q_emb = embed_text(req.message)

        # 넉넉히 후보를 뽑아서 BM25로 재정렬
        candidates = client.search(
            collection_name=cname,
            query_vector=q_emb,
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

    append_chat(req.chat_id, "user", req.message)
    answer = ollama_chat(prompt)
    append_chat(req.chat_id, "assistant", answer)

    return {"answer": answer, "retrieved": picked}

@app.post("/chat_stream")
def chat_stream(req: ChatReq):
    """
    /chat 과 동일한 로직인데, 답변을 스트리밍으로 반환
    - 프론트는 수신 chunk를 그대로 화면에 이어붙임
    """
    client = get_client()
    cname = COLLETION

    existing = [c.name for c in client.get_collections().collections]
    has_col = cname in existing

    docs = []
    if has_col:
        q_emb = embed_text(req.message)
        candidates = client.search(
            collection_name=cname,
            query_vector=q_emb,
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
    prompt = build_prompt(
        chat_id=req.chat_id,
        user_msg=req.message,
        retrieved_chunks=picked,
        recent_turns=history
    )

    # 대화 저장(사용자)
    append_chat(req.chat_id, "user", req.message)

    def gen():
      full = ""
      for delta in ollama_chat_stream(prompt):
          full += delta
          yield delta
      # 스트림 끝나면 최종 답을 저장
      append_chat(req.chat_id, "assistant", full)

    return StreamingResponse(gen(), media_type="text/plain; charset=utf-8")

@app.get("/models")
def get_models():
    """
    프론트 드롭다운에 뿌릴 모델 목록 + 현재 선택된 모델
    """
    available = ollama_list_models()
    return {
        "current": get_chat_model(),
        "available": available,
    }

@app.post("/models/select")
def select_model(req: SelectModelReq):
    """
    선택된 모델을 서버 런타임에 반영 (메모리)
    """
    available = ollama_list_models()
    if req.model not in available:
        return {"ok": False, "error": "model not available", "available": available, "current": get_chat_model()}

    set_chat_model(req.model)
    return {"ok": True, "current": get_chat_model()}

@app.get("/embed/models")
def list_embed_models():
    # ✅ 프론트에서 드롭다운/토글로 사용
    return {"models": HF_EMBED_MODELS, "default": DEFAULT_EMBED_MODEL}