import requests
import json
from typing import Iterator
from .config import settings

def _auth_headers():
    h = {"Content-Type": "application/json"}
    if settings.OLLAMA_API_KEY:
        h["Authorization"] = f"Bearer {settings.OLLAMA_API_KEY}"
    return h


def ollama_chat(prompt: str, model: str | None = None) -> str:
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    model = model or settings.OLLAMA_CHAT_MODEL
    print(f"[LLM] generate model={model} url={url}", flush=True)
    r = requests.post(
        url,
        headers=_auth_headers(),
        json={"model": model, "prompt": prompt, "stream": False},
        timeout=120,
    )
    r.raise_for_status()
    return r.json()["response"]

def ollama_chat_stream(prompt: str, model: str | None = None) -> Iterator[str]:
    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    model = model or settings.OLLAMA_CHAT_MODEL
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
    FREE_MODEL_ALLOWLIST = [
        "ministral-3:8b",
        "ministral-3:14b",
        "gemma3:4b",
        "gemma3:12b",
    ]
    return FREE_MODEL_ALLOWLIST
    # url = f"{settings.OLLAMA_BASE_URL}/api/tags"
    # r = requests.get(url, headers=_auth_headers(), timeout=60)
    # r.raise_for_status()
    # data = r.json()

    # # 보통 {"models":[{"name":"..."}]} 형태
    # # models = [m.get("name") for m in data.get("models", []) if m.get("name")]
    # # 중복 제거 + 정렬
    # # return sorted(list(set(models)))

    # FREE_MODEL_ALLOWLIST = {
    #     "ministral-3:8b",
    #     "ministral-3:14b",
    #     "gemma3:4b",
    #     "gemma3:12b",
    # }

    # models = [
    #     m["name"]
    #     for m in data.get("models", [])
    #     if m.get("name") in FREE_MODEL_ALLOWLIST
    # ]
    # return models