import os
from pydantic_settings import BaseSettings
from threading import Lock
from typing import Optional


class Settings(BaseSettings):
    """
    애플리케이션 전역 설정

    - .env 파일을 자동으로 읽음
    - 환경변수 > .env > 기본값 순서로 적용
    """

    # ======================
    # Ollama Cloud 설정
    # ======================

    # Ollama API 서버 주소 (Cloud 사용 시 전 세계 공통)
    OLLAMA_BASE_URL: str = "https://ollama.com"

    # Ollama API Key (필수)
    OLLAMA_API_KEY: str 

    # 사용할 모델 이름
    OLLAMA_CHAT_MODEL: str = "ministral-3:14b"
    # OLLAMA_EMBED_MODEL: str = "nomic-embed-text"
    HF_EMBED_MODEL: str = "intfloat/multilingual-e5-small"

    # ======================
    # Qdrant 설정
    # ======================

    # Qdrant 서버 주소
    QDRANT_URL: str

    # ======================
    # 로컬 데이터 저장 경로
    # ======================

    DATA_DIR: str = os.path.join(
        os.path.dirname(__file__),
        "..",
        "data"
    )
    UPLOAD_DIR: str = os.path.join(DATA_DIR, "uploads")
    CHAT_DIR: str = os.path.join(DATA_DIR, "chats")
    INSTR_DIR: str = os.path.join(DATA_DIR, "instructions")
    USERS_DIR: str = os.path.join(DATA_DIR, "users")

    # ======================
    # 현재 접속한 사용자 ID
    # ======================

    CURRENT_USER_ID: Optional[str] = None

    class Config:
        # FastAPI 실행 시 backend/.env 파일 자동 로드
        env_file = os.path.join(
            os.path.dirname(__file__),
            "..",
            ".env"
        )
        env_file_encoding = "utf-8"

# 설정 인스턴스 (전역에서 import 해서 사용)
settings = Settings()

# 런타임 모델 상태 추가
_model_lock = Lock()
_current_chat_model = settings.OLLAMA_CHAT_MODEL  # ✅ 최초는 config.py에 있는 모델명

def get_chat_model() -> str:
    with _model_lock:
        return _current_chat_model

def set_chat_model(model_name: str) -> None:
    global _current_chat_model
    with _model_lock:
        _current_chat_model = model_name
