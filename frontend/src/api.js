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

export async function chat({ user_id, chat_id, message, top_k = 5 }) {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id, chat_id, message, top_k }),
  });
  return res.json();
}