import json
import os
from pathlib import Path
from datetime import datetime
from .config import settings

def ensure_dirs():
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.CHAT_DIR, exist_ok=True)
    os.makedirs(settings.INSTR_DIR, exist_ok=True)
    os.makedirs(settings.USERS_DIR, exist_ok=True)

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
            "num_uploaded": 0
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