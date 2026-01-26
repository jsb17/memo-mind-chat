// frontend/src/App.jsx: 실제 메인 화면의 내용을 담는 파일(화면 레이아웃 + 다른 컴포넌트들 조립 + 상태&이벤트 처리)

import { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";

export default function App() {
  const [userId] = useState("demo");
  const [chatId] = useState("room1");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  const styles = useMemo(
    () => ({
      page: {
        height: "100vh",
        background: "#ffffff",
        color: "#0f172a",
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, "Noto Sans KR", Arial',
      },
      shell: {
        height: "100%",
        display: "grid",
        gridTemplateColumns: sidebarCollapsed ? "56px 1fr" : "320px 1fr",
        gap: 16,
        padding: 16,
        boxSizing: "border-box",
        transition: "grid-template-columns 180ms ease",
      },
      main: {
        border: "1px solid rgba(15, 23, 42, 0.10)",
        borderRadius: 16,
        background: "#ffffff",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
      },
      topbar: {
        padding: "12px 16px",
        borderBottom: "1px solid rgba(15, 23, 42, 0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        background: "#ffffff",
      },
      title: { fontSize: 14, fontWeight: 800, letterSpacing: 0.2 },
      meta: { fontSize: 12, color: "rgba(15, 23, 42, 0.65)" },
      badge: {
        fontSize: 12,
        padding: "6px 10px",
        borderRadius: 999,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "rgba(15, 23, 42, 0.03)",
        whiteSpace: "nowrap",
      },
      content: { flex: 1, minHeight: 0 },
    }),
    [sidebarCollapsed]
  );

  return (
    <div style={styles.page}>
      <div style={styles.shell}>
        <Sidebar
          userId={userId}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
        />

        <div style={styles.main}>
          <div style={styles.topbar}>
            <div>
              <div style={styles.title}>Personal Memo RAG</div>
              <div style={styles.meta}>내 메모 기반 검색 + 최근 대화 5턴 기억</div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div style={styles.badge}>user: {userId}</div>
              <div style={styles.badge}>chat: {chatId}</div>
            </div>
          </div>

          <div style={styles.content}>
            <ChatPanel userId={userId} chatId={chatId} />
          </div>
        </div>
      </div>
    </div>
  );
}