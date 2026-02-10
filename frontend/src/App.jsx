import { useEffect, useMemo, useRef, useState } from "react";
import LeftSidebar from "./components/LeftSidebar";
import LeftDrawer from "./components/LeftDrawer";
import ChatPanel from "./components/ChatPanel";
import ModelSelector from "./components/ModelSelector";
import ProfileMenu from "./components/ProfileMenu";
import ClickCatcher from "./components/ClickCatcher";

import {
  getModels,
  userRegister,
  listMemos,
  listChats,
  checkUserExists,
  uploadFile,
  registerMemo,
  deleteMemo,
  createChat,
  loadConversation,
  selectChatModel,
  deleteChat, // ✅ 추가
  getChatInstruction,
  setChatInstruction,
} from "./api";

import { ThemeContext } from "./theme/ThemeContext";
import { THEME_LIST, THEMES } from "./theme/themes";

export default function App() {
  const [userId, setUserId] = useState(() => localStorage.getItem("user_id") || null);
  const [chatId, setChatId] = useState(() => localStorage.getItem("chat_id") || null);
  const [chatLogs, setChatLogs] = useState([]);

  const skipNextLoadChatIdRef = useRef(null);

  const [themeId, setThemeId] = useState(() => localStorage.getItem("theme_id") || "strawberry");
  const theme = useMemo(() => THEMES[themeId] || THEMES.strawberry, [themeId]);
  const changeTheme = (id) => {
    setThemeId(id);
    localStorage.setItem("theme_id", id);
  };

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState("memos");

  const [memos, setMemos] = useState([]);
  const [chats, setChats] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  const [currentModel, setCurrentModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [modelOpen, setModelOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [toast, setToast] = useState({ open: false, title: "", desc: "" });
  const popToast = (title, desc = "") => {
    setToast({ open: true, title, desc });
    window.clearTimeout(popToast._t);
    popToast._t = window.setTimeout(() => setToast({ open: false, title: "", desc: "" }), 1600);
  };

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [userExistsError, setUserExistsError] = useState("");
  const [loginUserId, setLoginUserId] = useState("");

  // ✅ 채팅방 지침 조회
  const onGetChatInstruction = async (targetChatId) => {
    const res = await getChatInstruction(targetChatId);
    if (!res?.ok) throw new Error(res?.error || "지침 조회 실패");
    return res.chat_instruction || "";
  };

  // ✅ 채팅방 지침 저장
  const onSaveChatInstruction = async (targetChatId, instructionText) => {
    const res = await setChatInstruction(targetChatId, instructionText || "");
    if (!res?.ok) throw new Error(res?.error || "지침 저장 실패");
    return res.chat_instruction || "";
  };

  useEffect(() => {
    (async () => {
      const res = await getModels();
      setCurrentModel(res.current);
      setAvailableModels(res.available || []);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!userId) {
        setMemos([]);
        setChats([]);
        setChatId(null);
        setChatLogs([]);
        localStorage.removeItem("chat_id");
        return;
      }

      try {
        setListLoading(true);
        const [mRes, cRes] = await Promise.all([listMemos(userId), listChats(userId)]);
        setMemos(mRes?.items || []);

        const chatList = Array.isArray(cRes) ? cRes : cRes?.items || [];
        setChats(chatList);

        const exists = chatId && chatList.some((c) => c.chat_id === chatId);
        if (!exists) {
          const next = chatList[0]?.chat_id || null;
          setChatId(next);
          if (next) localStorage.setItem("chat_id", next);
          else localStorage.removeItem("chat_id");
        }
      } catch (e) {
        popToast("목록 로드 실패", e?.message || "백엔드 상태/로그를 확인해줘");
      } finally {
        setListLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    (async () => {
      if (!userId || !chatId) {
        setChatLogs([]);
        return;
      }

      if (skipNextLoadChatIdRef.current === chatId) {
        return;
      }

      try {
        const res = await loadConversation(chatId);
        const conv = res?.conversation || [];

        if (Array.isArray(conv) && conv.length > 0) {
          const first = conv[0];
          const isMeta =
            first &&
            typeof first === "object" &&
            ("chat_id" in first || "use_model" in first || "chat_instruction" in first);

          if (isMeta && first?.use_model) setCurrentModel(first.use_model);
          setChatLogs(isMeta ? conv.slice(1) : conv);
        } else {
          setChatLogs([]);
        }
      } catch {
        setChatLogs([]);
      }
    })();
  }, [userId, chatId]);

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
      toastWrap: { position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)", zIndex: 120 },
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
    if (!chatId) {
      popToast("채팅방 필요", "채팅방을 만든 뒤 모델을 바꿀 수 있어");
      return;
    }
    try {
      const res = await selectChatModel(chatId, m);
      if (!res.ok) {
        popToast("모델 변경 실패", res.error || "사용 가능한 모델 목록을 확인해줘");
        if (res.available) setAvailableModels(res.available);
        return;
      }
      setCurrentModel(m);
      setModelOpen(false);
      popToast("✅ 모델 변경", `${chatId} → ${m}`);
    } catch (e) {
      popToast("모델 변경 실패", e?.message || "백엔드 상태 확인");
    }
  };

  const onRegisterUser = async () => {
    const trimmed = newUserId.trim();
    if (!trimmed) return setRegisterError("사용자 ID를 입력해줘.");

    try {
      setRegisterLoading(true);
      setRegisterError("");
      const data = await userRegister(trimmed);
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

  const onLogin = async () => {
    const trimmed = loginUserId.trim();
    if (!trimmed) return popToast("로그인 필요", "사용자 ID를 입력해줘");

    try {
      setUserExistsError("");
      const data = await checkUserExists(trimmed);
      if (!data || data.status !== "ok") return setUserExistsError("⛔ 등록된 사용자 ID가 아닙니다.");

      setUserId(trimmed);
      localStorage.setItem("user_id", trimmed);
      popToast("✅ 로그인 완료", `${trimmed} 로 접속했어`);
      setLoginUserId("");
      setProfileOpen(false);
    } catch (e) {
      setUserExistsError(e?.message || "로그인 중 오류 발생");
    }
  };

  const onLogout = () => {
    setUserId(null);
    localStorage.removeItem("user_id");
    localStorage.removeItem("chat_id");
    setChatLogs([]);
    popToast("로그아웃", "다시 로그인해줘");
    setProfileOpen(false);
  };

  const overlayOn = modelOpen || profileOpen || settingsOpen;

  const ensureChatAndGetId = async () => {
    if (!userId) throw new Error("로그인이 필요합니다.");
    if (chatId) return chatId;

    const res = await createChat(userId);
    const newId = res?.chat_id;
    if (!newId) throw new Error("채팅방 생성 실패(chat_id 없음)");

    skipNextLoadChatIdRef.current = newId;

    setChatId(newId);
    localStorage.setItem("chat_id", newId);

    setChats((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      const filtered = arr.filter((c) => c?.chat_id !== newId);
      return [{ chat_id: newId }, ...filtered];
    });

    try {
      const cRes = await listChats(userId);
      const chatList = Array.isArray(cRes) ? cRes : cRes?.items || [];
      setChats(chatList);
    } catch {}

    return newId;
  };

  const markChatReadyForLoad = (id) => {
    if (skipNextLoadChatIdRef.current === id) skipNextLoadChatIdRef.current = null;
  };

  // =========================
  // ✅ 채팅방 삭제 핸들러 (추가)
  // =========================
  const onDeleteChat = async (targetChatId) => {
    if (!userId) return popToast("로그인 필요", "프로필에서 로그인 먼저 해줘");
    if (!targetChatId) return;

    try {
      popToast("삭제", "채팅방 삭제 중...");

      const res = await deleteChat(targetChatId);
      if (!res?.ok) throw new Error(res?.error || "채팅방 삭제 실패");

      // ✅ 1) 목록에서 제거
      setChats((prev) => (Array.isArray(prev) ? prev.filter((c) => c?.chat_id !== targetChatId) : []));

      // ✅ 2) 삭제한 채팅방이 현재 열려있던 채팅방이면, 다른 채팅방으로 이동/비우기
      if (chatId === targetChatId) {
        // 최신 state 반영이 비동기라, 여기서는 "삭제 후 목록"을 다시 받아 안전하게 결정
        try {
          const cRes = await listChats(userId);
          const chatList = Array.isArray(cRes) ? cRes : cRes?.items || [];
          setChats(chatList);

          const nextId = chatList[0]?.chat_id || null;
          setChatId(nextId);
          if (nextId) localStorage.setItem("chat_id", nextId);
          else localStorage.removeItem("chat_id");

          setChatLogs([]);
        } catch {
          // 목록 재조회 실패 시라도 최소한 현재 chatId는 비워줌
          setChatId(null);
          localStorage.removeItem("chat_id");
          setChatLogs([]);
        }
      } else {
        // 현재 채팅방이 아니면, 목록만 동기화(선택)
        try {
          const cRes = await listChats(userId);
          const chatList = Array.isArray(cRes) ? cRes : cRes?.items || [];
          setChats(chatList);
        } catch {}
      }

      popToast("✅ 삭제 완료", targetChatId);
    } catch (e) {
      popToast("삭제 실패", e?.message || "백엔드 로그 확인");
    }
  };

  return (
    <ThemeContext.Provider value={{ themeId, theme, setThemeId: changeTheme }}>
      <div style={styles.page}>
        <ClickCatcher show={overlayOn} onClick={closeAllPopovers} />

        {toast.open && (
          <div style={styles.toastWrap}>
            <div style={styles.toast}>
              <div style={styles.toastTitle}>{toast.title}</div>
              {toast.desc ? <div style={styles.toastDesc}>{toast.desc}</div> : null}
            </div>
          </div>
        )}

        <div style={styles.shell}>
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
              onHelp={() => popToast("📘 도움말", "사용법/단축키/FAQ는 TODO")}
              onBugReport={() => popToast("🐞 버그 신고", "버그 신고는 TODO")}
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
                onUploadMemoFile={async (file) => {
                  if (!userId) return popToast("로그인 필요", "프로필에서 로그인 먼저 해줘");
                  try {
                    popToast("업로드", "파일 업로드 중...");
                    const up = await uploadFile(userId, file);

                    popToast("등록", "메모 등록(임베딩) 중...");
                    const reg = await registerMemo({ user_id: userId, file_id: up.file_id, title: file.name });
                    if (!reg?.ok) throw new Error(reg?.error || "메모 등록 실패");

                    const mRes = await listMemos(userId);
                    setMemos(mRes?.items || []);
                    popToast("✅ 등록 완료", file.name);
                  } catch (e) {
                    popToast("업로드/등록 실패", e?.message || "백엔드 로그 확인");
                  }
                }}
                onCreateChat={async () => {
                  if (!userId) return popToast("로그인 필요", "프로필에서 로그인 먼저 해줘");
                  try {
                    const res = await createChat(userId);
                    const newChatId = res?.chat_id;
                    if (!newChatId) throw new Error("chat_id 없음");

                    setChats((prev) => {
                      const arr = Array.isArray(prev) ? prev : [];
                      const filtered = arr.filter((c) => c?.chat_id !== newChatId);
                      return [{ chat_id: newChatId }, ...filtered];
                    });

                    try {
                      const cRes = await listChats(userId);
                      const chatList = Array.isArray(cRes) ? cRes : cRes?.items || [];
                      setChats(chatList);
                    } catch {}

                    setChatId(newChatId);
                    localStorage.setItem("chat_id", newChatId);
                    popToast("✅ 새 채팅방", newChatId);
                  } catch (e) {
                    popToast("채팅방 생성 실패", e?.message || "확인 필요");
                  }
                }}
                activeChatId={chatId}
                onSelectChat={(id) => {
                  setChatId(id);
                  localStorage.setItem("chat_id", id);
                  popToast("채팅방 이동", id);
                }}
                onDeleteMemo={async (memo) => {
                  if (!userId) return popToast("로그인 필요", "프로필에서 로그인 먼저 해줘");

                  try {
                    const fileId = memo?.file_id;
                    if (!fileId) throw new Error("file_id가 없어 삭제할 수 없습니다.");

                    popToast("삭제", "메모 삭제 중...");

                    const res = await deleteMemo({
                      user_id: userId,
                      file_id: fileId,
                    });

                    if (!res?.ok) throw new Error(res?.error || "삭제 실패");

                    setMemos((prev) => (Array.isArray(prev) ? prev.filter((m) => m?.file_id !== fileId) : []));

                    try {
                      const mRes = await listMemos(userId);
                      setMemos(mRes?.items || []);
                    } catch {}

                    popToast("✅ 삭제 완료", memo?.title || fileId || "메모");
                  } catch (e) {
                    popToast("삭제 실패", e?.message || "백엔드 로그 확인");
                  }
                }}
                // ✅ 추가: 채팅방 삭제 전달
                onDeleteChat={onDeleteChat}
                onGetChatInstruction={onGetChatInstruction}
                onSaveChatInstruction={onSaveChatInstruction}
              />
            )}
          </div>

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
                  logs={chatLogs}
                  setLogs={setChatLogs}
                  ensureChatAndGetId={ensureChatAndGetId}
                  markChatReadyForLoad={markChatReadyForLoad}
                  onRequireLogin={() => popToast("로그인 필요", "프로필에서 로그인 먼저 해줘")}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}