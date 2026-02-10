# from .storage import load_instruction

def build_prompt(
        chat_id: str, 
        user_msg: str, # 사용자 질문
        retrieved_chunks: list[str], # top_k개의 관련 청크
        recent_turns: list[dict],   # 최근 대화 이력 5턴
        chat_instruction: str,      # 채팅방 지침
    ) -> str:
    recent = recent_turns[-5:] if len(recent_turns) > 5 else recent_turns
    convo_text = ""
    for t in recent:
        role = t.get("role")
        content = t.get("content")

        # ✅ meta/깨진 로그는 스킵
        if not role or content is None:
            continue
        convo_text += f"{t['role'].upper()}: {t['content']}\n"

    ctx = "\n\n".join([f"- {c}" for c in retrieved_chunks])

    prompt = f"""[INSTRUCTION]
{chat_instruction}

[RECENT_CONVERSATION]
{convo_text}

[RETRIEVED_MEMOS]
{ctx}

[USER]
{user_msg}

[INSTRUCTION]
- 위 메모/대화 문맥을 참고해서 한국어로 쉽게 설명해줘.
- 모르면 모른다고 말하고, 어떤 정보가 더 필요한지 한 줄로 알려줘.
"""
    print(f"[build_prompt] {prompt}")
    return prompt