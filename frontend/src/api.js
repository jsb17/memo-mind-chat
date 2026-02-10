// src/api.js
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function apiFetch(path, { method = "GET", headers, body } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: headers || {},
    body,
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) msg = data.detail;
      else if (data?.error) msg = data.error;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  return res.text();
}

/** ------------------------
 *  Models
 *  ------------------------ */
export async function getModels() {
  return apiFetch("/models", { method: "GET" });
}

export async function selectChatModel(chat_id, model) {
  return apiFetch("/chat/model/select", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id, model }),
  });
}

/** ------------------------
 *  User
 *  ------------------------ */
export async function userRegister(user_id) {
  return apiFetch("/user/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id }),
  });
}

export async function checkUserExists(user_id) {
  return apiFetch("/user/exists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id }),
  });
}

/** ------------------------
 *  Memo
 *  ------------------------ */
export async function uploadFile(user_id, file) {
  const fd = new FormData();
  fd.append("file", file);

  return apiFetch(`/memo/upload?user_id=${encodeURIComponent(user_id)}`, {
    method: "POST",
    body: fd,
  });
}

export async function registerMemo({ user_id, file_id, title }) {
  return apiFetch("/memo/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, file_id, title }),
  });
}

export async function listMemos(user_id, limit = 50) {
  return apiFetch(`/memo/list?user_id=${encodeURIComponent(user_id)}&limit=${limit}`, {
    method: "GET",
  });
}

export async function deleteMemo({ user_id, file_id }) {
  return apiFetch("/memo/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, file_id }),
  });
}

/** ------------------------
 *  Chats
 *  ------------------------ */
export async function createChat(user_id) {
  return apiFetch(`/chat/create?user_id=${encodeURIComponent(user_id)}`, {
    method: "POST",
  });
}

export async function listChats(user_id) {
  return apiFetch(`/chat/list?user_id=${encodeURIComponent(user_id)}`, {
    method: "POST",
  });
}

export async function loadConversation(chat_id) {
  return apiFetch(`/chat/load_conversation?chat_id=${encodeURIComponent(chat_id)}`, {
    method: "POST",
  });
}

// ✅ 채팅방 삭제
export async function deleteChat(chat_id) {
  return apiFetch("/chat/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id }),
  });
}

/** ✅ 스트리밍 채팅 */
export async function chatStream({ user_id, chat_id, message, top_k = 5, onDelta }) {
  const res = await fetch(`${BASE_URL}/chat_stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, chat_id, message, top_k }),
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) msg = data.detail;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");

  let full = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    full += chunk;
    onDelta?.(chunk);
  }
  return full;
}