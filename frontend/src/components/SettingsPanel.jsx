import { useEffect, useMemo, useState } from "react";
import LeftSidebar from "./components/LeftSidebar";
import LeftDrawer from "./components/LeftDrawer";
import ChatPanel from "./components/ChatPanel";
import ModelSelector from "./components/ModelSelector";
import ProfileMenu from "./components/ProfileMenu";
import ClickCatcher from "./components/ClickCatcher";
import SettingsPanel from "./components/SettingsPanel";
import { getModels, selectModel, userRegister } from "./api";

import { ThemeContext } from "./theme/ThemeContext";
import { THEME_LIST, THEMES } from "./theme/themes";

export default function App() {
  // ===== user/chat =====
  const [userId, setUserId] = useState(() => localStorage.getItem("user_id") || "demo");
  const [chatId] = useState("room1");

  // ===== theme =====
  const [themeId, setThemeId] = useState(() => localStorage.getItem("theme_id") || "strawberry");
  const theme = useMemo(() => THEMES[themeId] || THEMES.strawberry, [themeId]);

  const changeTheme = (id) => {
    setThemeId(id);
    localStorage.setItem("theme_id", id);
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

  // ===== settings panel =====
  const [settingsOpen, setSettingsOpen] = useState(false);

  // ===== toast =====
  const [toast, setToast] = useState({ open: false, msg: "" });
  const popToast = (msg) => {
    setToast({ open: true, msg });
    window.clearTimeout(popToast._t);
    popToast._t = window.setTimeout(() => setToast({ open: false, msg: "" }), 1100);
  };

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
        position: "relative",
      },
      shell: {
        height: "100%",
        display: "flex",
        gap: 16,
        padding: 16,
        boxSizing: "border-box",
        alignItems: "stretch",
      },
      leftRail: { display: "flex", gap: 16, alignItems: "stretch", position: "relative" },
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
      toastWrap: {
        position: "fixed",
        top: 18,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 120,
      },
      toast: {
        minWidth: 260,
        height: 44,
        borderRadius: 16,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
        display: "grid",
        placeItems: "center",
        fontSize: 13.5,
        fontWeight: 900,
        color: theme.text,
      },
    };
  }, [theme]);

  const closeAllPopovers = () => {
    setModelOpen(false);
    setProfileOpen(false);
    setSettingsOpen(false);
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

  const overlayOn = modelOpen || profileOpen || settingsOpen;

  return (
    <ThemeContext.Provider value={{ themeId, theme, setThemeId: changeTheme }}>
      <div style={styles.page}>
        <ClickCatcher show={overlayOn} onClick={closeAllPopovers} />

        {/* Toast */}
        {toast.open && (
          <div style={styles.toastWrap}>
            <div style={styles.toast}>{toast.msg}</div>
          </div>
        )}

        <div style={styles.shell}>
          {/* LEFT: sidebar + drawer */}
          <div style={styles.leftRail}>
            <LeftSidebar
              userId={userId}
              onClickProfile={() => {
                setProfileOpen((v) => !v);
                setModelOpen(false);
                setSettingsOpen(false);
              }}
              onClickMemos={() => {
                closeAllPopovers();
                toggleDrawerBy("memos");
              }}
              onClickChats={() => {
                closeAllPopovers();
                toggleDrawerBy("chats");
              }}
              onClickSettings={() => {
                setSettingsOpen((v) => !v);
                setModelOpen(false);
                setProfileOpen(false);
              }}
              settingsActive={settingsOpen}
            />

            {drawerOpen && <LeftDrawer tab={drawerTab} onChangeTab={setDrawerTab} />}

            {/* Settings Panel (popover) */}
            <SettingsPanel
              open={settingsOpen}
              themeId={themeId}
              themes={THEME_LIST}
              onSelectTheme={(id) => {
                changeTheme(id);
                popToast(`테마: ${THEMES[id]?.name || id}`);
              }}
              onHelp={() => popToast("도움말 열기 (TODO)")}
              onBugReport={() => popToast("버그 신고 열기 (TODO)")}
              supportEmail="support@memomind.chat"
              versionLabel="v1.0.0 · Build 001"
              onToast={popToast}
            />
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
                    setSettingsOpen(false);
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