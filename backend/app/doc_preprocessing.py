# backend/app/doc_preprocessing.py: 문서 로드 → 텍스트 클리닝 → 청킹

import re
from pathlib import Path
from langchain_text_splitters import RecursiveCharacterTextSplitter


def read_file(file_path: str) -> str:
    """
    파일을 읽어서 문자열로 반환
    """
    path = Path(file_path)

    if path.suffix not in [".md", ".txt"]:
        raise ValueError("⛔ 지원하지 않는 파일 형식입니다 (.md, .txt만 가능)")

    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()
    

def clean_text(text: str) -> str:
    """
    문서를 임베딩하기 전, 기본적인 정제 수행
    """
    # 앞뒤 공백 제거
    text = text.strip()

    # 너무 많은 줄바꿈 정리 (3줄 이상 → 2줄)
    text = re.sub(r"\n{3,}", "\n\n", text)

    # 탭 문자 제거
    text = text.replace("\t", " ")

    # 연속 공백 정리
    text = re.sub(r" {2,}", " ", text)

    return text


def chunk_text(
        text: str,
        chunk_size: int = 500,
        chunk_overlap: int = 100,
    ) -> list[str]:
    """
    클리닝된 텍스트를 토큰 기준으로 청킹 => 청크 리스트 반환
     - chunk_size: 청크 최대 토큰 수
     - chunk_overlap: 청크 간 겹칠 토큰 수
     - tokenizer: tiktoken의 OpenAI 계열(BPE 계열) tokenizer 기준으로 토큰 수를 계산
        (실제 임베딩 모델의 tokenizer와 완전 동일하지는 않지만, RAG용 청킹에서는 충분히 정확한 근사치로 계산됨)
    """
    splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", " ", ""], # 문단 → 문장 → 단어 → 글자 단위 split
    )

    return splitter.split_text(text)


def preprocess_document(file_path: str) -> list[str]:
    """
    문서 로드 → 클리닝 → 청킹 과정을 한 번에 수행하는 파이프라인
    """
    raw_text = read_file(file_path)
    cleaned_text = clean_text(raw_text)
    chunks = chunk_text(cleaned_text)

    return chunks