# 🧠 MemoMind Chat

[![Python](https://img.shields.io/badge/Python-3.11.14-blue?logo=python&logoColor=white)](https://www.python.org/)
[![Version](https://img.shields.io/badge/Version-0.1.0-orange)](https://gitlab.am.micube.dev/sebin07/2026_llm_study)

> 자주 까먹는 개인 기술 메모를 **벡터 DB(Qdrant)** 에 저장하고  
> 질문 한 번으로 바로 찾아서 설명해주는 **개인 맞춤형 RAG 챗봇 시스템**


## 📌 프로젝트 개요

이 프로젝트는 **개인 기술 스터디 / 실험용 챗봇 시스템**으로,

- 흩어져 있는 기술 메모들을 파일로 업로드
- 임베딩 후 벡터 DB(Qdrant)에 저장
- 질문 시 관련 메모를 검색(RAG)
- 최근 대화 문맥과 사용자 지침을 함께 고려해
- **개인 맞춤형 답변**을 **빠르게** 생성하는 것을 목표로 합니다.


## 🎯 핵심 목표

- ❌ “어디다 메모해놨는지 기억 안 남”
- ❌ “전에 정리했는데 다시 찾아보기 귀찮음”

➡️ **질문 한 번으로, 내가 정리해둔 메모 기반 답변 받기**


## 📊 MemoMind Chat 화면
### 전체 화면
<img src="assets/memo-mind-chat UI.png" height="350">

### 채팅방 사이드 바 및 채팅방 지침 설정 화면
<p>
  <img src="assets/memo-mind-chat UI_채팅 사이드바.png" height="350">
  <img src="assets/memo-mind-chat UI_채팅방 지침.png" height="350">
</p>


## 🧩 주요 기능

### 1. 개인 기술 메모 벡터 저장 (Vector DB)
- txt / md 등의 기술 메모 파일 업로드
- 파일을 chunk 단위로 분리 후 임베딩
- **Qdrant**에 사용자별 컬렉션으로 저장

### 2. 하이브리드 검색 기반 RAG
- 임베딩 기반 **Semantic Search**
- BM25 기반 **Keyword Re-ranking**
- 두 방식을 결합해 검색 정확도 개선

### 3. 채팅방 단위 단기 기억
- 최근 **대화 5턴**을 프롬프트에 그대로 주입
- 대화 흐름이 끊기지 않도록 설계

### 4. 채팅방 단위 지침 / 프로필 관리
- 채팅방마다 별도의 JSON 지침 파일 사용
- 예:
  - 이 채팅방의 주제
  - 답변 스타일(쉽게 / 자세히 / 요약 등)

### 5. 파일 기반 데이터 관리
- 대화 이력, 지침을 모두 **파일(JSON)** 로 관리
- 구조가 단순하고 디버깅이 쉬움
- 추후 DB로 확장 가능한 구조


## 🏗️ 시스템 아키텍처 개요
```
[React Frontend]
|
| (HTTP API)
v
[FastAPI Backend]
|
|-- Ollama (LLM / Embedding)
|
|-- Qdrant (Vector DB)
|
|-- File Storage
├─ uploads/ (원본 메모)
├─ chats/ (채팅 이력)
└─ instructions/ (지침 / 프로필)
```


## 🧪 사용 흐름 예시
1. 메모 파일 업로드 (/upload)
2. 메모 등록 → 임베딩 → Qdrant 저장 (/register)
3. 질문 입력 (/chat)
4. 관련 메모 검색 + 최근 대화 + 사용자 지침을 조합해 답변 생성


## 📂 프로젝트 구조
```
memo-mind-chat/
    ├── backend/ 
        ├── app/
            ├── config.py         # 환경설정 및 경로 관리
            ├── hybrid_search.py  # BM25 기반 키워드 재랭킹
            ├── llm_ollama.py     # Ollama LLM / 임베딩 호출
            ├── main.py           # FastAPI 엔드포인트 정의
            ├── storage.py        # 채팅/지침 JSON 저장 관리
            └── vdb.py            # Qdrant 벡터 DB 관리
        ├── data/
            ├── chats/        # 채팅방별 대화 이력(JSON)
            ├── instructions/ # 채팅방별 지침/프로필(JSON)
            └── uploads/      # 업로드된 원본 메모 파일 목록
        ├── .env.example      # 환경변수 파일 예시
        └── requirements.txt  # 백엔드에서 필요한 Python 패키지 목록
    ├── frontend/ 
        ├── src/
            ├── components/     # React 메인 화면에 조립될 컴포넌트 묶음
                ├── ChatPanel.jsx   # 챗봇 대화 UI
                ├── MemoList.jsx    # 메모 목록 UI
                ├── Sidebar.jsx     # 사이드바 UI
                └── UploadPanel.jsx # 메모 업로드/등록 UI
            ├── api.js          # 백엔드(API 서버)와 통신하는 함수 모음
            ├── App.jsx         # React 메인 화면 구성
            └── main.jsx        # React 시작점(entry point)
        ├── index.html          # 웹페이지 시작점(entry point)
        ├── package-lock.json   # 사용 라이브러리 + 실제 버전 명시(완전 동일한 라이브러리 조합 보장)
        ├── package.json        # 사용 라이브러리 명시
        └── vite.config.js      # Vite 설정 파일
    ├── .gitignore  # git 무시 파일 목록
    └── README.md   # 프로젝트 설명서
```


## ⚙️ 기술 스택
> **Backend**
>- Python
>- FastAPI
>- Qdrant (Vector DB)
>- Ollama (LLM + Embedding)
>- BM25 (rank-bm25)

> **Frontend**
>- React
>- Vite


## 🚀 실행 방법
1️⃣ Qdrant 실행 (예시)
> `docker run -p 6333:6333 qdrant/qdrant`

2️⃣ 환경 변수 설정
> `.env` 파일의 `OLLAMA_BASE_URL`, `OLLAMA_API_KEY`, `QDRANT_URL` 설정

3️⃣ Backend 실행
> `cd backend`<br>
> `pip install -r requirements.txt`<br>
> `uvicorn app.main:app --reload --port 8000`

4️⃣ Frontend 실행
> **(Node.js가 설치되어 있지 않은 경우)**<br>
> `sudo apt update`<br>
> `sudo apt install nodejs npm`

> `cd frontend`<br>
> `npm install`<br>
> `npm run dev -- --host 0.0.0.0 --port 5173`


## 🔮 향후 확장 아이디어
- VDB에서 파일 단위 메모 삭제 (chunk 전체 제거)
- 프롬프트 수정 UI (사용자가 직접 수정하면 바로 반영할 수 있도록)
- SQLite 메타 DB 추가 (파일 목록/관리 고도화)
- RDB를 통한 다중 사용자 및 사용자별 대화 이력 저장/관리