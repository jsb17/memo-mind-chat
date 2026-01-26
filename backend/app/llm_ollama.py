import requests
from .config import settings


def _headers():
    return {
        "Authorization": f"Bearer {settings.OLLAMA_API_KEY}",
        "Content-Type": "application/json",
    }


def ollama_embed(text: str) -> list[float]:
    # Cloud base URL: https://ollama.com/api  (문서)
    url = f"{settings.OLLAMA_BASE_URL}/api/embeddings"
    payload = {
        "model": settings.OLLAMA_EMBED_MODEL,
        "prompt": text,
    }

    res = requests.post(url, json=payload, headers=_headers(), timeout=60)
    # 에러 메시지가 보이도록(디버깅용)
    if not res.ok:
        raise RuntimeError(f"Ollama embeddings error {res.status_code}: {res.text}")
    return res.json()["embedding"]


def ollama_chat(prompt: str) -> str:
    url = f"{settings.OLLAMA_BASE_URL}/api/chat"
    payload = {
        "model": settings.OLLAMA_CHAT_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "stream": False,
    }

    res = requests.post(url, json=payload, headers=_headers(), timeout=120)
    if not res.ok:
        raise RuntimeError(f"Ollama chat error {res.status_code}: {res.text}")

    return res.json()["message"]["content"]