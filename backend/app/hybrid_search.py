from rank_bm25 import BM25Okapi

def tokenize_ko_en(text: str) -> list[str]:
    """
    아주 단순 토크나이저(기본 골격용)
    - 실제 서비스면: 형태소 분석기/언어별 토크나이저로 교체 추천
    """
    return [t.strip().lower() for t in text.replace("\n", " ").split() if t.strip()]

def bm25_rank(query: str, docs: list[str], top_k: int = 5) -> list[int]:
    """문서 리스트에 대해 BM25로 top_k 인덱스 반환"""
    tokenized_docs = [tokenize_ko_en(d) for d in docs]
    bm25 = BM25Okapi(tokenized_docs)
    scores = bm25.get_scores(tokenize_ko_en(query))
    ranked = sorted(range(len(docs)), key=lambda i: scores[i], reverse=True)
    return ranked[:top_k]