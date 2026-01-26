from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams
from .config import settings

_client = None

def get_client() -> QdrantClient:
    global _client
    if _client is None:
        # QDRANT_URL 예: http://localhost:6333
        # config.py에 아래 env를 추가로 쓰는 방식(권장):
        # QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
        # 여기서는 OLLAMA_BASE_URL처럼 env로 받는다고 가정하고 settings에 없으면 기본값 사용
        qdrant_url = getattr(settings, "QDRANT_URL", "http://localhost:6333")
        _client = QdrantClient(url=qdrant_url)
    return _client

def collection_name(user_id: str) -> str:
    # 사용자별 컬렉션 분리
    return f"user_{user_id}_memos"

def ensure_collection(user_id: str, vector_size: int):
    """
    Qdrant는 컬렉션 생성 시 vector_size가 필요함.
    - 처음 임베딩한 벡터 길이로 생성
    """
    client = get_client()
    name = collection_name(user_id)

    existing = [c.name for c in client.get_collections().collections]
    if name in existing:
        return

    client.create_collection(
        collection_name=name,
        vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
    )