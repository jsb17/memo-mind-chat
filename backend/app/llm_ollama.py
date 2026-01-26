import requests
import json
from typing import Iterator
from .config import settings

def _auth_headers() -> dict:
    if not settings.OLLAMA_API_KEY:
        return {}
    return {"Authorization": f"Bearer {settings.OLLAMA_API_KEY}"}

def ollama_embed(text: str) -> list[float]:
    url = f"{settings.OLLAMA_BASE_URL}/api/embeddings"
    r = requests.post(
        url,
        headers=_auth_headers(),
        json={"model": settings.OLLAMA_EMBED_MODEL, "prompt": text},
        timeout=60,
    )
    r.raise_for_status()
    return r.json()["embedding"]

def ollama_chat(prompt: str) -> str:
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    r = requests.post(
        url,
        headers=_auth_headers(),
        json={"model": settings.OLLAMA_CHAT_MODEL, "prompt": prompt, "stream": False},
        timeout=120,
    )
    r.raise_for_status()
    return r.json()["response"]

def ollama_chat_stream(prompt: str) -> Iterator[str]:
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    with requests.post(
        url,
        headers=_auth_headers(),
        json={"model": settings.OLLAMA_CHAT_MODEL, "prompt": prompt, "stream": True},
        stream=True,
        timeout=300,
    ) as r:
        r.raise_for_status()
        for line in r.iter_lines(decode_unicode=True):
            if not line:
                continue
            obj = json.loads(line)
            delta = obj.get("response", "")
            if delta:
                yield delta
            if obj.get("done", False):
                break
