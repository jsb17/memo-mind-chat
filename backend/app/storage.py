import json
import os
from pathlib import Path
from datetime import datetime
from .config import settings
from typing import Any, Dict, List, Optional

def ensure_dirs():
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.CHAT_DIR, exist_ok=True)
    os.makedirs(settings.INSTR_DIR, exist_ok=True)
    os.makedirs(settings.USERS_DIR, exist_ok=True)

def chat_path(chat_id: str) -> str:
    return os.path.join(settings.CHAT_DIR, f"{chat_id}.json")



def load_chat_history(chat_id: str) -> list[dict]:
    """채팅방 대화 이력 로드"""
    p = chat_path(chat_id)
    if not os.path.exists(p):
        return []
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)

def append_chat(chat_id: str, role: str, content: str):
    """채팅방 대화 이력 누적 저장"""
    hist = load_chat_history(chat_id)
    hist.append({
        "ts": datetime.utcnow().isoformat(),
        "role": role,       # "user" | "assistant"
        "content": content
    })
    with open(chat_path(chat_id), "w", encoding="utf-8") as f:
        json.dump(hist, f, ensure_ascii=False, indent=2)



def create_chats(chat_id) -> bool:
    try:
        chats = [{
            "chat_id": chat_id,
            "chat_instruction": "",
            "use_model": settings.OLLAMA_CHAT_MODEL
        }]

        CHAT_FILE = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))

        with open(CHAT_FILE, "w", encoding="utf-8") as f:
            json.dump(chats, f, ensure_ascii=False, indent=2)

        return True  # ✅ 파일 생성 성공

    except Exception as e:
        print(f"[ERROR] failed to create chat file ({chat_id}): {e}")
        return False  # ❌ 파일 생성 실패


def load_users() -> list[dict]:
    """
    users.json 파일을 읽어서 사용자 리스트 반환
    파일이 없으면 새로 생성하고 빈 리스트 반환
    """
    USERS_FILE = Path(os.path.join(settings.USERS_DIR, "users.json"))
    if not USERS_FILE.exists():
        with open(USERS_FILE, "w", encoding="utf-8") as f:
            json.dump([], f, ensure_ascii=False, indent=2)
        return []

    with open(USERS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_users(users: list[dict]) -> None:
    """
    사용자 리스트를 users.json에 저장
    """
    USERS_FILE = Path(os.path.join(settings.USERS_DIR, "users.json"))
    with open(USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, ensure_ascii=False, indent=2)

def register_user(user_id: str) -> bool:
    """
    사용자 ID를 users.json에 등록
    - 등록 완료 시 True, 실패 시 False 반환
    """
    users = load_users()
    print(f"[/register_user] load_users({len(users)}명): {users}")

    # 중복 체크
    if any(u["user_id"] == user_id for u in users):
        print("⛔ 이미 존재하는 사용자입니다.")
        return False
    else:
        users.append({
            "user_id": user_id,
            "num_uploaded": 0,
            "num_chats": 0
        })
        save_users(users)
        print(f"[/register_user] save_users: '{user_id}' 등록 완료")
        return True

def increase_num_uploaded(user_id: str) -> int:
    """
    특정 사용자의 num_uploaded(업로드한 메모 개수)를 1 증가
    """
    users = load_users()
    num_uploaded = 0

    for user in users:
        if user["user_id"] == user_id:
            user["num_uploaded"] += 1 
            num_uploaded = user["num_uploaded"]
            break

    save_users(users)
    return num_uploaded

def increase_idx(user_id: str, idx_name: str) -> int:
    """
    특정 사용자의 num_uploaded(업로드한 메모 개수)를 1 증가
    - inx_name: "num_uploaded" | "num_chats"
    """
    users = load_users()
    idx = 0

    for user in users:
        if user["user_id"] == user_id:
            user[idx_name] += 1 
            idx = user[idx_name]
            break

    save_users(users)
    return idx

def check_user_exists(user_id: str) -> bool:
    """
    users.json에 존재하는(등록된) 사용자 확인
    - users.json에 존재하면 True, 존재하지 않으면 False 반환
    """
    users = load_users()
    print(f"[check_user_exists] load_users({len(users)}명): {users}")

    # 중복 체크
    for user in users:
        if user['user_id'] == user_id:
            return True

    print("⛔ 등록되지 않은 사용자입니다. 가입 후 로그인해주세요.")
    return False


def load_chat_meta(chat_id: str) -> Dict[str, Any]:
    """
    chat 파일의 0번째(meta) dict를 반환. 없으면 기본 meta 생성 형태로 반환.
    """
    p = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))
    if not p.exists():
        return {
            "chat_id": chat_id,
            "chat_instruction": "",
            "use_model": settings.OLLAMA_CHAT_MODEL,
        }

    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        if isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict) and "chat_id" in data[0]:
            md = data[0]
            if "use_model" not in md:
                md["use_model"] = settings.OLLAMA_CHAT_MODEL
            if "chat_instruction" not in md:
                md["chat_instruction"] = ""
            return md
    except Exception:
        pass

    return {
        "chat_id": chat_id,
        "chat_instruction": "",
        "use_model": settings.OLLAMA_CHAT_MODEL,
    }

def set_chat_model_in_file(chat_id: str, model: str) -> bool:
    """
    chat 파일의 meta.use_model을 수정해서 저장
    """
    p = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))
    if not p.exists():
        return False

    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        if not isinstance(data, list):
            data = []

        # meta 보정
        if len(data) == 0 or not isinstance(data[0], dict) or "chat_id" not in data[0]:
            data.insert(0, {"chat_id": chat_id, "chat_instruction": "", "use_model": settings.OLLAMA_CHAT_MODEL})

        data[0]["use_model"] = model

        # atomic write (간단 버전)
        tmp = p.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(p)
        return True
    except Exception as e:
        print(f"[WARN] set_chat_model_in_file failed: {chat_id} err={e}")
        return False
    
def delete_chat_file(chat_id: str) -> bool:
    """
    ✅ data/chats/{chat_id}.json 파일을 삭제
    - 성공: True
    - 파일 없음: False
    """
    chat_dir = Path(settings.CHAT_DIR)

    # ✅ 안전장치: chat_dir 밖으로 탈출하는 경로 조작 방지
    target = (chat_dir / f"{chat_id}.json").resolve()
    if chat_dir.resolve() not in target.parents:
        # ../../ 같은 경로 공격 방지
        raise ValueError("invalid chat_id path")

    if not target.exists():
        return False

    if not target.is_file():
        raise ValueError("target is not a file")

    target.unlink()  # 실제 삭제
    return True

def instr_path(chat_id: str) -> str:
    return os.path.join(settings.INSTR_DIR, f"{chat_id}.json")

# def load_instruction(chat_id: str) -> dict:
#     """
#     채팅방 단위 지침/프로필 JSON 로드
#     예: {"system": "...", "profile": {"topic":"...", "user_pref":"..."}}
#     """
#     p = instr_path(chat_id)
#     if not os.path.exists(p):
#         return {"system": "", "profile": {}}
#     with open(p, "r", encoding="utf-8") as f:
#         return json.load(f)

def get_chat_instruction(chat_id: str) -> str:
    p = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))
    if not p.exists():
        raise FileNotFoundError()

    with open(p, "r", encoding="utf-8") as f:
        data = json.load(f)

    # ✅ 파일 첫 원소가 meta라고 가정
    if not isinstance(data, list) or len(data) == 0 or not isinstance(data[0], dict):
        return ""

    return str(data[0].get("chat_instruction", "") or "")


def set_chat_instruction(chat_id: str, instruction: str) -> str:
    p = Path(os.path.join(settings.CHAT_DIR, f"{chat_id}.json"))
    if not p.exists():
        raise FileNotFoundError()

    with open(p, "r", encoding="utf-8") as f:
        data = json.load(f)

    # ✅ meta 없으면 생성
    if not isinstance(data, list):
        data = []

    if len(data) == 0 or not isinstance(data[0], dict):
        data.insert(0, {"chat_id": chat_id, "chat_instruction": "", "use_model": ""})

    data[0]["chat_id"] = data[0].get("chat_id") or chat_id
    data[0]["chat_instruction"] = instruction

    with open(p, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    return instruction