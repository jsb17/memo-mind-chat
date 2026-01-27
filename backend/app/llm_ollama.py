import requests
import json
from typing import Iterator
from .config import settings, get_chat_model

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
    model = get_chat_model()
    print(f"[LLM] generate model={model} url={url}", flush=True)
    r = requests.post(
        url,
        headers=_auth_headers(),
        json={"model": model, "prompt": prompt, "stream": False},
        timeout=120,
    )
    r.raise_for_status()
    return r.json()["response"]

def ollama_chat_stream(prompt: str) -> Iterator[str]:
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    model = get_chat_model()
    print(f"[LLM] generate model={model} url={url}", flush=True)
    with requests.post(
        url,
        headers=_auth_headers(),
        json={"model": model, "prompt": prompt, "stream": True},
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

# 모델 목록 조회용(ollama.com/api/tags 사용)
def ollama_list_models() -> list[str]:
    url = f"{settings.OLLAMA_BASE_URL}/api/tags"
    r = requests.get(url, headers=_auth_headers(), timeout=60)
    r.raise_for_status()
    data = r.json()

    # 보통 {"models":[{"name":"..."}]} 형태
    # models = [m.get("name") for m in data.get("models", []) if m.get("name")]
    # 중복 제거 + 정렬
    # return sorted(list(set(models)))

    FREE_MODEL_ALLOWLIST = {
        "ministral-3:8b",
        "ministral-3:14b",
        "gemma3:4b",
        "gemma3:12b",
    }

    models = [
        m["name"]
        for m in data.get("models", [])
        if m.get("name") in FREE_MODEL_ALLOWLIST
    ]
    return models