import { useEffect, useState } from "react";
import { listMemos, deleteMemo } from "../api";

export default function MemoList({ userId }) {
  const [items, setItems] = useState([]);

  const refresh = async () => {
    const res = await listMemos(userId);
    setItems(res.items || []);
  };

  useEffect(() => { refresh(); }, [userId]);

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h3>등록된 메모(간단 목록)</h3>
      <button onClick={refresh}>새로고침</button>
      <ul>
        {items.map((it) => (
          <li key={it.file_id} style={{ marginTop: 8 }}>
            <b>{it.title}</b> (file_id: {it.file_id})
            <div style={{ fontSize: 12, color: "#666" }}>
              샘플 삭제: chunk 하나만 지워보기(기본골격)
            </div>
            <button
              onClick={async () => {
                await deleteMemo({ user_id: userId, memo_id: it.sample_memo_id });
                await refresh();
              }}
            >
              샘플 chunk 삭제
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}