// frontend/src/App.jsx
import { useEffect, useMemo, useState } from "react";
import LeftSidebar from "./components/LeftSidebar";
import LeftDrawer from "./components/LeftDrawer";
import ChatPanel from "./components/ChatPanel";
import ModelSelector from "./components/ModelSelector";
import ProfileMenu from "./components/ProfileMenu";
import ClickCatcher from "./components/ClickCatcher";
import { getModels, selectModel, userRegister } from "./api";

import { ThemeContext } from "./theme/ThemeContext";
import { THEME_LIST, THEMES } from "./theme/themes";

export default function App() {
  // ===== user/chat =====
  const [userId, setUserId] = useState(() => localStorage.getItem("user_id") || "demo");
  const [chatId] = useState("room1");

  // ===== theme =====
  const [themeOpen, setThemeOpen] = useState(false);
  const [themeId, setThemeId] = useState(() => localStorage.getItem("theme_id") || "strawberry");
  const theme = useMemo(() => THEMES[themeId] || THEMES.strawberry, [themeId]);

  const changeTheme = (id) => {
    setThemeId(id);
    localStorage.setItem("theme_id", id);
    setThemeOpen(false);
  };

  // ===== left drawer =====
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState("memos");

  // ===== model dropdown =====
  const [currentModel, setCurrentModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [modelOpen, setModelOpen] = useState(false);

  // ===== profile menu =====
  const [profileOpen, setProfileOpen] = useState(false);

  // ===== add user/register =====
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");

  // ===== switch user =====
  const [switchUserId, setSwitchUserId] = useState("");

  useEffect(() => {
    (async () => {
      const res = await getModels();
      setCurrentModel(res.current || "");
      setAvailableModels(res.available || []);
    })();
  }, []);

  const styles = useMemo(() => {
    return {
      page: {
        minHeight: "100vh",
        height: "100vh",
        background: theme.bg,
        color: theme.text,
        fontFamily:
          'system-ui, -apple-system, Segoe UI, Roboto, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
      },
      shell: {
        height: "100%",
        display: "flex",
        gap: 16,
        padding: 16,
        boxSizing: "border-box",
        alignItems: "stretch",
      },
      leftRail: { display: "flex", gap: 16, alignItems: "stretch" },
      mainCard: {
        flex: 1,
        minWidth: 0,
        borderRadius: 24,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.08)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      },
      header: {
        height: 64,
        padding: "12px 20px",
        borderBottom: `1px solid ${theme.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: theme.surface,
        boxSizing: "border-box",
      },
      content: {
        flex: 1,
        minHeight: 0,
        padding: 20,
        boxSizing: "border-box",
        background: theme.surface,
      },
      title: { fontSize: 20, fontWeight: 800 },
      rightHeader: { display: "flex", alignItems: "center", gap: 12 },
    };
  }, [theme]);

  const closeAllPopovers = () => {
    setModelOpen(false);
    setProfileOpen(false);
    setThemeOpen(false);
    setShowAddUser(false);
    setRegisterError("");
  };

  const toggleDrawerBy = (tab) => {
    if (drawerOpen && drawerTab === tab) {
      setDrawerOpen(false);
      return;
    }
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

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
      if (!data || data.status !== "ok") {
        throw new Error("⛔ 이미 중복된 사용자 ID가 존재합니다.");
      }

      setUserId(data.user_id);
      localStorage.setItem("user_id", data.user_id);

      setNewUserId("");
      setShowAddUser(false);
      setProfileOpen(false);
    } catch (e) {
      setRegisterError(e?.message || "등록 중 오류가 발생했어.");
    } finally {
      setRegisterLoading(false);
    }
  };

  const onSwitchUser = () => {
    const trimmed = switchUserId.trim();
    if (!trimmed) {
      setRegisterError("변경할 사용자 ID를 입력해줘.");
      return;
    }

    setUserId(trimmed);
    localStorage.setItem("user_id", trimmed);

    setSwitchUserId("");
    setProfileOpen(false);
    setShowAddUser(false);
    setRegisterError("");
  };

  const overlayOn = modelOpen || profileOpen || themeOpen;

  return (
    <ThemeContext.Provider value={{ themeId, theme, setThemeId: changeTheme }}>
      <div style={styles.page}>
        <ClickCatcher show={overlayOn} onClick={closeAllPopovers} />

        <div style={styles.shell}>
          {/* LEFT: sidebar + drawer */}
          <div style={styles.leftRail}>
            <LeftSidebar
              userId={userId}
              onClickProfile={() => {
                setProfileOpen((v) => !v);
                setModelOpen(false);
                setThemeOpen(false);
              }}
              onClickMemos={() => {
                closeAllPopovers();
                toggleDrawerBy("memos");
              }}
              onClickChats={() => {
                closeAllPopovers();
                toggleDrawerBy("chats");
              }}
              themeOpen={themeOpen}
              onToggleTheme={() => {
                setThemeOpen((v) => !v);
                setModelOpen(false);
                setProfileOpen(false);
              }}
              themeId={themeId}
              themes={THEME_LIST}
              onSelectTheme={changeTheme}
            />

            {drawerOpen && <LeftDrawer tab={drawerTab} onChangeTab={setDrawerTab} />}
          </div>

          {/* MAIN CARD */}
          <div style={styles.mainCard}>
            <div style={styles.header}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={styles.title}>Memo Mind Chat</div>
                <div style={{ fontSize: 18, color: theme.primary }}>🍓</div>
              </div>

              <div style={styles.rightHeader}>
                <ModelSelector
                  currentModel={currentModel}
                  availableModels={availableModels}
                  open={modelOpen}
                  onToggle={() => {
                    setModelOpen((v) => !v);
                    setProfileOpen(false);
                    setThemeOpen(false);
                  }}
                  onSelect={onSelectModel}
                />
              </div>
            </div>

            <ProfileMenu
              open={profileOpen}
              anchor="leftTop"
              userId={userId}
              showAddUser={showAddUser}
              newUserId={newUserId}
              setNewUserId={setNewUserId}
              registerError={registerError}
              registerLoading={registerLoading}
              onToggleAddUser={() => {
                setShowAddUser((v) => !v);
                setRegisterError("");
              }}
              onRegisterUser={onRegisterUser}
              switchUserId={switchUserId}
              setSwitchUserId={setSwitchUserId}
              onSwitchUser={onSwitchUser}
              onLogin={() => closeAllPopovers()}
              onClose={() => closeAllPopovers()}
            />

            <div style={styles.content}>
              <div
                style={{
                  height: "100%",
                  borderRadius: 18,
                  border: `1px solid ${theme.border}`,
                  background: theme.surface,
                  overflow: "hidden",
                }}
              >
                <ChatPanel userId={userId} chatId={chatId} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}