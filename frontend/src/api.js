// frontend/src/api.js: 백엔드(API 서버)와 통신하는 함수들을 모아둔 파일

const BASE = "http://localhost:8000";

export async function uploadFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${BASE}/upload`, { method: "POST", body: fd });
  return res.json();
}

export async function registerMemo({ user_id, file_id, title }) {
  const res = await fetch(`${BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, file_id, title }),
  });
  return res.json();
}

export async function listMemos(user_id) {
  const res = await fetch(`${BASE}/list_memos?user_id=${encodeURIComponent(user_id)}`);
  return res.json();
}

export async function deleteMemo({ user_id, memo_id }) {
  const res = await fetch(`${BASE}/delete_memo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, memo_id }),
  });
  return res.json();
}

// 스트리밍 채팅: 서버가 text/plain으로 토큰(조각) 보내면 그대로 받아서 onDelta로 넘김
export async function chatStream(payload, onDelta) {
  const res = await fetch(`${BASE}/chat_stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "chat_stream failed");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    onDelta(chunk);
  }
}

export async function getModels() {
  const res = await fetch(`${BASE}/models`);
  return res.json();
}

export async function selectModel(model) {
  const res = await fetch(`${BASE}/models/select`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model }),
  });
  return res.json();
}

export async function userRegister(user_id) {
  const res = await fetch(`${BASE}/user/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id }),
  });
  return res.json(); // 다른 함수들과 통일: json을 바로 반환
}

export async function checkUserExists(user_id) {
  const res = await fetch(`${BASE}/user/exists`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id }),
  });
  return res.json(); // 다른 함수들과 통일: json을 바로 반환
}