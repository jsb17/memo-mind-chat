import { useEffect, useMemo, useState } from "react";
import LeftSidebar from "./components/LeftSidebar";
import LeftDrawer from "./components/LeftDrawer";
import ChatPanel from "./components/ChatPanel";
import ModelSelector from "./components/ModelSelector";
import ProfileMenu from "./components/ProfileMenu";
import ClickCatcher from "./components/ClickCatcher";
import { getModels, selectModel, userRegister, listMemos, checkUserExists } from "./api";

import { ThemeContext } from "./theme/ThemeContext";
import { THEME_LIST, THEMES } from "./theme/themes";

export default function App() {
  // ✅ 처음 접속 시 미로그인 상태
  const [userId, setUserId] = useState(() => {
    const saved = localStorage.getItem("user_id");
    return saved ? saved : null;
  });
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

  // ✅ 로그인 사용자별로 로드되는 목록
  const [memos, setMemos] = useState([]);
  const [chats, setChats] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  // ===== model dropdown =====
  const [currentModel, setCurrentModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [modelOpen, setModelOpen] = useState(false);

  // ===== profile menu =====
  const [profileOpen, setProfileOpen] = useState(false);

  // ===== settings panel =====
  const [settingsOpen, setSettingsOpen] = useState(false);

  // ===== toast =====
  const [toast, setToast] = useState({ open: false, title: "", desc: "" });
  const popToast = (title, desc = "") => {
    setToast({ open: true, title, desc });
    window.clearTimeout(popToast._t);
    popToast._t = window.setTimeout(() => setToast({ open: false, title: "", desc: "" }), 1600);
  };

  // ===== add user/register =====
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [userExistsError, setUserExistsError] = useState("");

  // ===== login input =====
  const [loginUserId, setLoginUserId] = useState("");

  useEffect(() => {
    (async () => {
      const res = await getModels();
      setCurrentModel(res.current || "");
      setAvailableModels(res.available || []);
    })();
  }, []);

  // ✅ 로그인(userId) 바뀔 때마다: 해당 사용자 메모/채팅 목록 로드
  useEffect(() => {
    (async () => {
      if (!userId) {
        setMemos([]);
        setChats([]);
        return;
      }
      try {
        setListLoading(true);
        const [mRes, cRes] = await Promise.all([listMemos(userId), listChats(userId)]);
        setMemos(mRes?.items || []);
        setChats(cRes?.items || []);
      } catch (e) {
        popToast("목록 로드 실패", "백엔드 상태/로그를 확인해줘");
      } finally {
        setListLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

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
        minWidth: 380,
        maxWidth: 560,
        minHeight: 78,
        padding: "14px 20px",
        borderRadius: 18,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 12px 34px rgba(17,24,39,0.12)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 4,
        color: theme.text,
        boxSizing: "border-box",
        textAlign: "center",
      },
      toastTitle: { fontSize: 14, fontWeight: 900 },
      toastDesc: { fontSize: 12.5, fontWeight: 650, color: theme.muted, lineHeight: 1.4 },
    };
  }, [theme]);

  const closeAllPopovers = () => {
    setModelOpen(false);
    setProfileOpen(false);
    setSettingsOpen(false);
    setShowAddUser(false);
    setRegisterError("");
    setUserExistsError("");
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
      popToast("모델 변경 실패", res.error || "사용 가능한 모델 목록을 확인해줘");
      if (res.available) setAvailableModels(res.available);
      return;
    }
    setCurrentModel(res.current);
    setModelOpen(false);
  };

  // ✅ 신규 사용자 등록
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

      // ✅ 등록=로그인 처리
      setUserId(data.user_id);
      localStorage.setItem("user_id", data.user_id);

      popToast("✅ 로그인 완료", `${data.user_id} 로 접속했어`);

      setNewUserId("");
      setShowAddUser(false);
      setProfileOpen(false);
    } catch (e) {
      setRegisterError(e?.message || "등록 중 오류가 발생했어.");
    } finally {
      setRegisterLoading(false);
    }
  };

  // ✅ 로그인(기존 사용자 id로 접속)
  const onLogin = async () => {
    const trimmed = loginUserId.trim();
    if (!trimmed) {
      popToast("로그인 필요", "사용자 ID를 입력해줘");
      return;
    }
    
    try {
      setUserExistsError("");

      const data = await checkUserExists(trimmed)
      
      if (!data || data.status != "ok") {
          console.log('⭐⭐')
          setUserExistsError("⛔ 등록된 사용자 ID가 아닙니다.");
          return;
        }
      
      // 로그인
      setUserId(trimmed);
      localStorage.setItem("user_id", trimmed);
      popToast("✅ 로그인 완료", `${trimmed} 로 접속했어`);
      setLoginUserId("");
      setProfileOpen(false);
    } catch (e) {
      setUserExistsError(e?.message || "로그인 중 오류 발생")
    }
  };

  // ✅ 로그아웃
  const onLogout = () => {
    setUserId(null);
    localStorage.removeItem("user_id");
    popToast("로그아웃", "다시 로그인해줘");
    setProfileOpen(false);
  };

  const overlayOn = modelOpen || profileOpen || settingsOpen;

  return (
    <ThemeContext.Provider value={{ themeId, theme, setThemeId: changeTheme }}>
      <div style={styles.page}>
        <ClickCatcher show={overlayOn} onClick={closeAllPopovers} />

        {/* Toast */}
        {toast.open && (
          <div style={styles.toastWrap}>
            <div style={styles.toast}>
              <div style={styles.toastTitle}>{toast.title}</div>
              {toast.desc ? <div style={styles.toastDesc}>{toast.desc}</div> : null}
            </div>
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
              settingsOpen={settingsOpen}
              themeId={themeId}
              themes={THEME_LIST}
              onSelectTheme={(id) => {
                changeTheme(id);
                popToast("🎨 테마 변경", `${THEMES[id]?.name || id} 테마가 적용되었습니다`);
              }}
              onHelp={() => popToast("📘 도움말", "사용법/단축키/FAQ를 여는 기능은 TODO")}
              onBugReport={() => popToast("🐞 버그 신고", "버그 신고 폼/모달 연결은 TODO")}
              supportEmail="support@memomind.chat"
              versionLabel="v1.0.0 · Build 001"
              onToast={popToast}
            />

            {drawerOpen && (
              <LeftDrawer
                tab={drawerTab}
                onChangeTab={setDrawerTab}
                userId={userId}
                memos={memos}
                chats={chats}
                loading={listLoading}
                onRequireLogin={() => popToast("로그인 필요", "⚠️ 프로필에서 로그인 먼저 해줘")}
              />
            )}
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
              userId={userId}
              loginUserId={loginUserId}
              setLoginUserId={setLoginUserId}
              onLogin={onLogin}
              onLogout={onLogout}
              showAddUser={showAddUser}
              onToggleAddUser={() => {
                setShowAddUser((v) => !v);
                setRegisterError("");
              }}
              newUserId={newUserId}
              setNewUserId={setNewUserId}
              registerError={registerError}
              registerLoading={registerLoading}
              onRegisterUser={onRegisterUser}

              userExistsError={userExistsError}
              setUserExistsError={setUserExistsError}
              
              onClose={closeAllPopovers}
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
                <ChatPanel
                  userId={userId}
                  chatId={chatId}
                  onRequireLogin={() =>
                    popToast("로그인 필요", "채팅을 사용하려면 프로필에서 로그인 먼저 해줘")
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}