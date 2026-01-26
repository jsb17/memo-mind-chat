import UploadPanel from "./UploadPanel";
import MemoList from "./MemoList";
import { useState } from "react";

export default function Sidebar({ userId, collapsed, onToggle }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const styles = {
    wrap: {
      border: "1px solid rgba(15, 23, 42, 0.10)",
      borderRadius: 16,
      background: "#ffffff",
      boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      height: "calc(100vh - 32px)",
    },
    header: {
      padding: "12px 12px",
      borderBottom: collapsed ? "none" : "1px solid rgba(15, 23, 42, 0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: collapsed ? "center" : "space-between",
      gap: 10,
      background: "#ffffff",
    },
    title: { fontSize: 13, fontWeight: 900, letterSpacing: 0.2 },
    toggleBtn: {
      padding: "8px 10px",
      borderRadius: 12,
      border: "1px solid rgba(15, 23, 42, 0.12)",
      background: "rgba(15, 23, 42, 0.03)",
      color: "#0f172a",
      cursor: "pointer",
      fontWeight: 900,
      fontSize: 12,
      whiteSpace: "nowrap",
    },
    body: { padding: 12, display: "flex", flexDirection: "column", gap: 12 },
    hint: { fontSize: 12, color: "rgba(15, 23, 42, 0.65)", lineHeight: 1.4 },
  };

  // ✅ 접힌 상태에서는 "내용"을 렌더링 자체를 안 함
  if (collapsed) {
    return (
      <aside style={styles.wrap}>
        <div style={styles.header}>
          <button style={styles.toggleBtn} onClick={onToggle} title="사이드바 펼치기">
            ☰
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside style={styles.wrap}>
      <div style={styles.header}>
        <div style={styles.title}>메모 관리</div>
        <button style={styles.toggleBtn} onClick={onToggle}>
          접기
        </button>
      </div>

      <div style={styles.body}>
        <div style={styles.hint}>
          업로드 → 등록(임베딩) 완료하면, 오른쪽 챗에서 자동으로 검색해서 답변해줘.
        </div>

        <UploadPanel userId={userId} onRegistered={() => setRefreshKey((k) => k + 1)} />
        <MemoList userId={userId} refreshKey={refreshKey} />
      </div>
    </aside>
  );
}