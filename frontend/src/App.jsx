// frontend/src/App.jsx: 실제 메인 화면의 내용을 담는 파일(화면 레이아웃 + 다른 컴포넌트들 조립 + 상태&이벤트 처리)

import { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";
import { getModels, selectModel, userRegister } from "./api";

export default function App() {
  const [userId, setUserId] = useState(() => localStorage.getItem("user_id") || "demo");
  const [chatId] = useState("room1");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [currentModel, setCurrentModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [modelOpen, setModelOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [switchUserId, setSwitchUserId] = useState("");

  const dropdownRef = useRef(null); // 모델 드롭다운
  const profileRef = useRef(null);  // 프로필 드롭다운

  useEffect(() => {
    (async () => {
      const res = await getModels();
      setCurrentModel(res.current || "");
      setAvailableModels(res.available || []);
    })();
  }, []);

  // 바깥 클릭 시 드롭다운 닫기
  // useEffect(() => {
  //   const onDoc = (e) => {
  //     if (!modelOpen) return;
  //     if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
  //       setModelOpen(false);
  //     }
  //   };
  //   document.addEventListener("mousedown", onDoc);
  //   return () => document.removeEventListener("mousedown", onDoc);
  // }, [modelOpen]);
  useEffect(() => {
    const onDoc = (e) => {
      // 모델 드롭다운 닫기
      if (modelOpen && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setModelOpen(false);
      }
      // 프로필 드롭다운 닫기 (+ 입력폼 정리)
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
        setShowAddUser(false);
        setRegisterError("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [modelOpen, profileOpen]);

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

      profileBtn: {
        width: 36,
        height: 36,
        borderRadius: "50%",
        border: "1px solid rgba(15, 23, 42, 0.14)",
        background: "rgba(15, 23, 42, 0.03)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 900,
        userSelect: "none",
      },
      profileDropdown: {
        position: "absolute",
        right: 0,
        top: "calc(100% + 8px)",
        width: 300,
        borderRadius: 14,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "#ffffff",
        boxShadow: "0 14px 40px rgba(15, 23, 42, 0.12)",
        padding: 12,
        zIndex: 60,
      },
      smallLabel: { fontSize: 12, color: "rgba(15,23,42,0.65)" },
      input: {
        width: "100%",
        padding: "10px 10px",
        borderRadius: 10,
        border: "1px solid rgba(15, 23, 42, 0.14)",
        outline: "none",
        fontSize: 12,
        boxSizing: "border-box",
      },
      primaryBtn: (disabled) => ({
        marginTop: 10,
        width: "100%",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid rgba(15, 23, 42, 0.9)",
        background: disabled ? "rgba(15, 23, 42, 0.08)" : "rgba(15, 23, 42, 0.95)",
        color: disabled ? "rgba(15, 23, 42, 0.55)" : "#fff",
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 900,
        fontSize: 12,
      }),
      plusBtn: {
        width: 28,
        height: 28,
        borderRadius: 10,
        border: "1px solid rgba(15, 23, 42, 0.14)",
        background: "#fff",
        cursor: "pointer",
        fontWeight: 900,
      },
      err: { marginTop: 8, fontSize: 12, color: "crimson" },
      ghostBtn: (disabled) => ({
        marginTop: 8,
        width: "100%",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid rgba(15, 23, 42, 0.14)",
        background: disabled ? "rgba(15, 23, 42, 0.04)" : "#fff",
        color: "rgba(15, 23, 42, 0.85)",
        cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 900,
        fontSize: 12,
      }),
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

  // ✅ [ADD] user_register API 호출
  const onRegisterUser = async () => {
    const trimmed = newUserId.trim();
    if (!trimmed) {
      setRegisterError("사용자 ID를 입력해줘.");
      return;
    }

    try {
      setRegisterLoading(true);
      setRegisterError("");

      const data = await userRegister(trimmed);
      console.log(data)

      // ✅ 새 응답: { status: "ok" | "error", user_id: "..." }
      if (!data || data.status != "ok") {
        // 서버가 에러 메시지를 따로 안 주면, 프론트에서 기본 문구 처리
        throw new Error("⛔ 이미 중복된 사용자 ID가 존재합니다.");
      }
      
      setUserId(data.user_id);
      localStorage.setItem("user_id", data.user_id);

      // UI 정리
      setNewUserId("");
      setShowAddUser(false);
      setProfileOpen(false);
    } catch (e) {
      setRegisterError(e?.message || "등록 중 오류가 발생했어.");
    } finally {
      setRegisterLoading(false);
    }
  };

  // ✅ [ADD] 현재 사용자 변경(로그인): 입력한 ID로 현재 사용자만 바꿈
  // - 서버에 존재 여부 확인은 안 함(원하면 list_users API로 검증 가능)
  const onSwitchUser = () => {
    const trimmed = switchUserId.trim();
    if (!trimmed) {
      setRegisterError("변경할 사용자 ID를 입력해줘.");
      return;
    }

    try {
      // TODO
      // setRegisterLoading(true);
      // setRegisterError("");

      // const data = await userRegister(trimmed);
      // console.log(data)

      // // ✅ 새 응답: { status: "ok" | "error", user_id: "..." }
      // if (!data || data.status != "ok") {
      //   // 서버가 에러 메시지를 따로 안 주면, 프론트에서 기본 문구 처리
      //   throw new Error("⛔ 이미 중복된 사용자 ID가 존재합니다.");
      // }
      
      setUserId(trimmed);
      localStorage.setItem("user_id", trimmed);

      // UI 정리
      setSwitchUserId("");
      setProfileOpen(false);
      setShowAddUser(false);
      setRegisterError("");
    } catch (e) {
      // setRegisterError(e?.message || "등록 중 오류가 발생했어.");
    } finally {
      // setRegisterLoading(false);
    }


    

    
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

              {/* ✅ [ADD] 우측 상단 동그라미 프로필 버튼 + 드롭다운 */}
              <div style={{ position: "relative" }} ref={profileRef}>
                <div
                  style={styles.profileBtn}
                  onClick={() => setProfileOpen((v) => !v)}
                  title="프로필"
                >
                  {String(userId).charAt(0).toUpperCase()}
                </div>

                {profileOpen && (
                  <div style={styles.profileDropdown}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={styles.smallLabel}>현재 사용자</div>
                      <button
                        style={styles.plusBtn}
                        title="사용자 ID 추가"
                        onClick={() => {
                          setShowAddUser((v) => !v);
                          setRegisterError("");
                        }}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ marginTop: 6, fontWeight: 900, fontSize: 13 }}>{userId}</div>

                    {showAddUser && (
                      <div style={{ marginTop: 12 }}>
                        <div style={{ ...styles.smallLabel, marginBottom: 6 }}>새 사용자 ID</div>
                        <input
                          style={styles.input}
                          value={newUserId}
                          onChange={(e) => setNewUserId(e.target.value)}
                          placeholder="예: sebang123"
                        />

                        {registerError && <div style={styles.err}>{registerError}</div>}

                        <button
                          style={styles.primaryBtn(registerLoading)}
                          onClick={onRegisterUser}
                          disabled={registerLoading}
                        >
                          {registerLoading ? "등록 중..." : "등록"}
                        </button>
                      </div>
                    )}

                    {/* ✅ [ADD] 현재 사용자 변경(로그인) UI */}
                    <div style={{ marginTop: 14, borderTop: "1px solid rgba(15,23,42,0.08)", paddingTop: 12 }}>
                      <div style={{ ...styles.smallLabel, marginBottom: 6 }}>현재 사용자 변경</div>
                      <input
                        style={styles.input}
                        value={switchUserId}
                        onChange={(e) => setSwitchUserId(e.target.value)}
                        placeholder="기존 사용자 ID 입력"
                      />
                      <button
                        style={styles.ghostBtn(false)}
                        onClick={onSwitchUser}
                        title="입력한 ID로 현재 사용자 변경"
                      >
                        이 ID로 접속하기
                      </button>
                      <div style={{ marginTop: 6, fontSize: 12, color: "rgba(15,23,42,0.6)" }}>
                        * 서버에 등록된 사용자 여부는 확인하지 않고, 현재 사용자만 변경해요.
                      </div>
                    </div>

                  </div>
                )}
              </div>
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
