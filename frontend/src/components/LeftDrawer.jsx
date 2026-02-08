// frontend/src/components/LeftDrawer.jsx
import { useTheme } from "../theme/ThemeContext";

export default function LeftDrawer({ tab, onChangeTab }) {
  const { theme } = useTheme();

  const tabBtn = (active) => ({
    width: 92,
    height: 34,
    borderRadius: 17,
    cursor: "pointer",
    border: active ? `1px solid ${theme.primary}` : `1px solid ${theme.border}`,
    background: active ? theme.primary : theme.bg,
    color: active ? "#fff" : theme.muted,
    fontWeight: active ? 900 : 800,
    fontSize: 13,
    display: "grid",
    placeItems: "center",
    userSelect: "none",
  });

  const card = {
    borderRadius: 18,
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    padding: 14,
  };

  const chip = (bg) => ({
    height: 20,
    padding: "0 10px",
    borderRadius: 999,
    background: bg,
    display: "inline-flex",
    alignItems: "center",
    fontSize: 11.5,
    fontWeight: 700,
    color: theme.text,
  });

  return (
    <div
      style={{
        width: 320,
        borderRadius: 24,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.08)",
        padding: 16,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 900, color: theme.text }}>관리</div>

      <div style={{ display: "flex", gap: 8 }}>
        <div style={tabBtn(tab === "memos")} onClick={() => onChangeTab("memos")}>
          Memos
        </div>
        <div style={tabBtn(tab === "chats")} onClick={() => onChangeTab("chats")}>
          Chats
        </div>
      </div>

      <div
        style={{
          height: 40,
          borderRadius: 16,
          background: theme.bg,
          border: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 12px",
          boxSizing: "border-box",
          color: theme.muted,
          fontSize: 13,
        }}
      >
        <div>검색: 제목/태그…</div>
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: theme.accent,
            opacity: 0.22,
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 4 }}>
        {tab === "memos" ? (
          <>
            <div style={card}>
              <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>📝 회의 아이디어</div>
              <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                발표용 요약 포인트 정리
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={chip(`${theme.primary}29`)}>#work</span>
                <span style={chip(`${theme.accent}2E`)}>#idea</span>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>📄 제품 기획</div>
              <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                MVP 기능 리스트 업데이트
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={chip(`${theme.primary}29`)}>#product</span>
              </div>
            </div>

            <button
              style={{
                height: 44,
                borderRadius: 18,
                border: `1px solid ${theme.primary}`,
                background: theme.primary,
                color: "#fff",
                fontWeight: 900,
                cursor: "pointer",
              }}
              onClick={() => alert("TODO: Add Memo")}
            >
              + Add Memo
            </button>
          </>
        ) : (
          <>
            <div style={card}>
              <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>💬 데일리 스탠드업</div>
              <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                마지막: “오늘 목표는…”
              </div>
              <div style={{ marginTop: 10 }}>
                <span style={chip(`${theme.primary}29`)}>#team</span>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>💬 아이디어 브레인</div>
              <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                마지막: “이 기능 어때?”
              </div>
              <div style={{ marginTop: 10 }}>
                <span style={chip(`${theme.accent}2E`)}>#idea</span>
              </div>
            </div>

            <button
              style={{
                height: 44,
                borderRadius: 18,
                border: `1px solid ${theme.primary}`,
                background: theme.primary,
                color: "#fff",
                fontWeight: 900,
                cursor: "pointer",
              }}
              onClick={() => alert("TODO: New Chat")}
            >
              + New Chat
            </button>
          </>
        )}
      </div>
    </div>
  );
}