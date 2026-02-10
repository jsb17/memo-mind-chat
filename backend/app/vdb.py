from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue
from .config import settings

_client = None
COLLECTION = "memos"

def get_client() -> QdrantClient:
    global _client
    if _client is None:
        qdrant_url = getattr(settings, "QDRANT_URL", "http://localhost:6333")
        _client = QdrantClient(url=qdrant_url)
    return _client

def ensure_collection(user_id: str, vector_size: int):
    """
    Qdrant Collenction이 없을 경우 새로 생성
    - vector_size = 사용 중인 임베딩 모델의 dimension
    - distance = 임베딩 유사도 검색 시 COSINE 기반 거리 계산
    """
    client = get_client()
    name = COLLECTION

    # 컬렉션이 없으면 생성
    existing = [c.name for c in client.get_collections().collections]
    if name not in existing:
        # 컬렉션 생성
        client.create_collection(
            collection_name=name,
            vectors_config=VectorParams(size=vector_size, distance=Distance.COSINE),
        )
        # payload index 생성
        for field in ["user_id", "file_id", "file_title", "file_path", "chunk_idx", "text", "created_at"]:
            client.create_payload_index(
                collection_name=name,
                field_name=field,
                field_schema="keyword",
            )

def upsert_chunk(client: QdrantClient, point_id: str, user_id: str, dense_vec: list[float], payload: dict):
    """만들어진 벡터(dense_vec)를 VDB에 Upsert"""
    payload = {**payload, "user_id": user_id}
    name = COLLECTION

    client.upsert(
        collection_name=name,
        points=[
            PointStruct(
                id=point_id,  # 보통 UUID 문자열 추천
                vector=dense_vec,
                payload=payload
            )
        ]
    )

def search_my_memos(client: QdrantClient, user_id: str, query_vec: list[float], top_k: int = 5):
    # ✅ user_id 필터를 무조건 걸어 “내 메모만” 검색
    flt = Filter(
        must=[FieldCondition(key="user_id", match=MatchValue(value=user_id))]
    )
    name = COLLECTION

    return client.search(
        collection_name=name,
        query_vector=query_vec,
        limit=top_k,
        query_filter=flt,
        with_payload=True,
    )