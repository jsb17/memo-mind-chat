import { useState } from "react";
import { chat } from "../api";

export default function ChatPanel({ userId, chatId }) {
  const [msg, setMsg] = useState("");
  const [logs, setLogs] = useState([]);

  const send = async () => {
    if (!msg.trim()) return;
    setLogs((prev) => [...prev, { role: "user", content: msg }]);

    const res = await chat({ user_id: userId, chat_id: chatId, message: msg, top_k: 5 });
    setLogs((prev) => [
      ...prev,
      { role: "assistant", content: res.answer },
    ]);
    setMsg("");
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h3>챗봇</h3>
      <div style={{ height: 260, overflow: "auto", background: "#fafafa", padding: 8 }}>
        {logs.map((l, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <b>{l.role}:</b> <span>{l.content}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="질문을 입력하세요"
          style={{ flex: 1 }}
        />
        <button onClick={send}>전송</button>
      </div>
      <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
        chat_id: {chatId} (최근 5턴 + 지침/프로필 JSON + 메모 검색결과로 답변)
      </div>
    </div>
  );
}