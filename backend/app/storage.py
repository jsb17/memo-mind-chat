import json
import os
from datetime import datetime
from .config import settings

def ensure_dirs():
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    # os.makedirs(settings.CHROMA_DIR, exist_ok=True)
    os.makedirs(settings.CHAT_DIR, exist_ok=True)
    os.makedirs(settings.INSTR_DIR, exist_ok=True)

def chat_path(chat_id: str) -> str:
    return os.path.join(settings.CHAT_DIR, f"{chat_id}.json")

def instr_path(chat_id: str) -> str:
    return os.path.join(settings.INSTR_DIR, f"{chat_id}.json")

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

def load_instruction(chat_id: str) -> dict:
    """
    채팅방 단위 지침/프로필 JSON 로드
    예: {"system": "...", "profile": {"topic":"...", "user_pref":"..."}}
    """
    p = instr_path(chat_id)
    if not os.path.exists(p):
        return {"system": "", "profile": {}}
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)