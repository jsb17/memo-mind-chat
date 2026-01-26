import { useEffect, useState } from "react";
import { listMemos, deleteMemo } from "../api";

export default function MemoList({ userId, refreshKey = 0 }) {
  const [items, setItems] = useState([]);
  const [busyId, setBusyId] = useState(null);

  const styles = {
    card: {
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 14,
      padding: 12,
      background: "rgba(255,255,255,0.02)",
      minHeight: 120,
    },
    header: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginBottom: 10,
    },
    h3: { margin: 0, fontSize: 13, fontWeight: 800 },
    btn: {
      padding: "8px 10px",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.12)",
      background: "rgba(255,255,255,0.04)",
      color: "rgba(255,255,255,0.92)",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 12,
      whiteSpace: "nowrap",
    },
    list: { display: "flex", flexDirection: "column", gap: 8 },
    item: {
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12,
      padding: 10,
      background: "rgba(0,0,0,0.18)",
    },
    title: { fontSize: 13, fontWeight: 750, lineHeight: 1.3 },
    meta: { fontSize: 12, opacity: 0.7, marginTop: 4 },
    actions: { marginTop: 8, display: "flex", gap: 8 },
    danger: {
      padding: "8px 10px",
      borderRadius: 12,
      border: "1px solid rgba(255,120,120,0.35)",
      background: "rgba(255,120,120,0.12)",
      color: "rgba(255,255,255,0.92)",
      cursor: "pointer",
      fontWeight: 800,
      fontSize: 12,
    },
    empty: { fontSize: 12, opacity: 0.7, lineHeight: 1.4 },
  };

  const refresh = async () => {
    const res = await listMemos(userId);
    setItems(res.items || []);
  };

  useEffect(() => {
    refresh();
  }, [userId, refreshKey]);

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <div style={styles.h3}>등록된 메모</div>
          <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>
            (기본 골격) 현재는 “샘플 chunk 삭제”만 제공
          </div>
        </div>
        <button style={styles.btn} onClick={refresh}>
          새로고침
        </button>
      </div>

      {items.length === 0 ? (
        <div style={styles.empty}>
          아직 등록된 메모가 없어. <br />
          위에서 파일을 등록하면 여기 목록이 채워져!
        </div>
      ) : (
        <div style={styles.list}>
          {items.map((it) => (
            <div key={it.file_id} style={styles.item}>
              <div style={styles.title}>{it.title || "(제목 없음)"}</div>
              <div style={styles.meta}>file_id: {it.file_id}</div>

              <div style={styles.actions}>
                <button
                  style={{ ...styles.danger, opacity: busyId === it.file_id ? 0.6 : 1 }}
                  disabled={busyId === it.file_id}
                  onClick={async () => {
                    setBusyId(it.file_id);
                    try {
                      await deleteMemo({ user_id: userId, memo_id: it.sample_memo_id });
                      await refresh();
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  title="샘플 chunk 하나만 삭제(데모용)"
                >
                  {busyId === it.file_id ? "삭제 중..." : "샘플 chunk 삭제"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}