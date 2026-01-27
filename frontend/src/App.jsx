// frontend/src/App.jsx: 실제 메인 화면의 내용을 담는 파일(화면 레이아웃 + 다른 컴포넌트들 조립 + 상태&이벤트 처리)

import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";
import { getModels, selectModel } from "./api";

export default function App() {
  const [userId] = useState("demo");
  const [chatId] = useState("room1");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [currentModel, setCurrentModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [modelOpen, setModelOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    (async () => {
      const res = await getModels();
      setCurrentModel(res.current || "");
      setAvailableModels(res.available || []);
    })();
  }, []);

  // 바깥 클릭 시 드롭다운 닫기
  useEffect(() => {
    const onDoc = (e) => {
      if (!modelOpen) return;
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setModelOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [modelOpen]);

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
      badge: {
        fontSize: 12,
        padding: "6px 10px",
        borderRadius: 999,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "rgba(15, 23, 42, 0.03)",
        whiteSpace: "nowrap",
      },
      modelBtn: {
        fontSize: 12,
        padding: "6px 12px",
        borderRadius: 999,
        border: "1px solid rgba(15, 23, 42, 0.14)",
        background: "rgba(59, 130, 246, 0.08)",
        cursor: "pointer",
        fontWeight: 800,
        display: "flex",
        alignItems: "center",
        gap: 6,
        whiteSpace: "nowrap",
      },
      dropdown: {
        position: "absolute",
        left: 0,
        top: "calc(100% + 8px)",
        width: 320,
        maxHeight: 320,
        overflow: "auto",
        borderRadius: 14,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "#ffffff",
        boxShadow: "0 14px 40px rgba(15, 23, 42, 0.12)",
        padding: 6,
        zIndex: 50,
      },
      item: (active) => ({
        padding: "10px 10px",
        borderRadius: 12,
        cursor: "pointer",
        background: active ? "rgba(59, 130, 246, 0.10)" : "transparent",
        border: active ? "1px solid rgba(59, 130, 246, 0.18)" : "1px solid transparent",
        fontSize: 12,
        fontWeight: active ? 900 : 700,
      }),
      content: { flex: 1, minHeight: 0 },
    }),
    [sidebarCollapsed]
  );

  const onSelectModel = async (m) => {
    const res = await selectModel(m);
    if (!res.ok) {
      alert(`모델 변경 실패: ${res.error}`);
      if (res.available) setAvailableModels(res.available);
      return;
    }
    setCurrentModel(res.current);
    setModelOpen(false);
  };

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
            {/* 🔹 왼쪽: 모델 토글 버튼만 */}
            <div style={{ position: "relative" }} ref={dropdownRef}>
              <div
                style={styles.modelBtn}
                onClick={() => setModelOpen((v) => !v)}
                title="사용할 LLM 모델 선택"
              >
                {currentModel || "model"} <span style={{ opacity: 0.6 }}>▾</span>
              </div>

              {modelOpen && (
                <div style={styles.dropdown}>
                  {availableModels.length === 0 ? (
                    <div
                      style={{
                        padding: 10,
                        fontSize: 12,
                        color: "rgba(15,23,42,0.65)",
                      }}
                    >
                      모델 목록 불러오는 중...
                    </div>
                  ) : (
                    availableModels.map((m) => (
                      <div
                        key={m}
                        style={styles.item(m === currentModel)}
                        onClick={() => onSelectModel(m)}
                        title={m}
                      >
                        {m}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 🔹 오른쪽: 상태 배지 */}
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
