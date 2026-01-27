# backend/app/embeddings_hf.py
from sentence_transformers import SentenceTransformer
from app.config import settings


# ✅ 서버 시작 후 1번만 로딩 (캐시)
_model = None

def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer(settings.HF_EMBED_MODEL)
    return _model

def embed_text(text: str) -> list[float]:
    model = _get_model()
    vec = model.encode([text], normalize_embeddings=True)[0]
    return vec.tolist()