// src/components/LeftDrawer.jsx
import { useMemo, useRef, useState } from "react";
import { useTheme } from "../theme/ThemeContext";

export default function LeftDrawer({
  tab,
  onChangeTab,
  userId,
  memos = [],
  chats = [],
  loading = false,
  onRequireLogin,
  onUploadMemoFile,
  onCreateChat,
  activeChatId,
  onSelectChat,

  // ✅ 기존: 메모 삭제
  onDeleteMemo,

  // ✅ 추가: 채팅방 삭제
  onDeleteChat,
}) {
  const { theme } = useTheme();
  const fileRef = useRef(null);

  const canUse = !!userId;

  // ✅ ⋯ 메뉴 상태 (memo/chat 공용)
  // menuOpen = { type: "memo"|"chat", id: string } | null
  const [menuOpen, setMenuOpen] = useState(null);

  // ✅ 삭제 확인 팝업 상태 (memo/chat 공용)
  // confirmTarget = { type:"memo"|"chat", item:any } | null
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const sortedChats = useMemo(() => {
    const copy = [...(chats || [])];
    copy.sort((a, b) => {
      const na = parseInt((a.chat_id || "").split("_")[1] || "0", 10);
      const nb = parseInt((b.chat_id || "").split("_")[1] || "0", 10);
      return nb - na;
    });
    return copy;
  }, [chats]);

  const styles = {
    wrap: {
      width: 360,
      borderRadius: 24,
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      boxShadow: "0 10px 30px rgba(17,24,39,0.08)",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    },
    head: {
      padding: 14,
      borderBottom: `1px solid ${theme.border}`,
      display: "flex",
      gap: 8,
      alignItems: "center",
      justifyContent: "space-between",
    },
    tabs: { display: "flex", gap: 8 },
    tabBtn: (active) => ({
      padding: "8px 10px",
      borderRadius: 12,
      border: `1px solid ${theme.border}`,
      background: active ? `${theme.primary}1A` : theme.surface,
      cursor: "pointer",
      fontWeight: 800,
      fontSize: 12,
      color: active ? theme.primary : theme.text,
    }),
    body: { flex: 1, minHeight: 0, overflow: "auto", padding: 14 },
    btn: (primary = false) => ({
      width: "100%",
      padding: "10px 12px",
      borderRadius: 14,
      border: `1px solid ${theme.border}`,
      background: primary ? `${theme.primary}1A` : theme.surface,
      color: primary ? theme.primary : theme.text,
      cursor: "pointer",
      fontWeight: 900,
    }),
    muted: { fontSize: 12, color: theme.muted, fontWeight: 650 },
    item: (active) => ({
      padding: 12,
      borderRadius: 16,
      border: `1px solid ${theme.border}`,
      background: active ? `${theme.primary}1A` : theme.surface,
      cursor: "pointer",
    }),
    itemTitle: { fontSize: 13, fontWeight: 900, color: theme.text },
    itemSub: { fontSize: 12, color: theme.muted, marginTop: 4, wordBreak: "break-all" },
    hr: { height: 1, background: theme.border, margin: "12px 0" },

    // ✅ row/⋯ 메뉴 공통
    row: { position: "relative" },
    rowInner: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    },
    ellipsisBtn: {
      width: 34,
      height: 34,
      borderRadius: 12,
      border: `1px solid ${theme.border}`,
      background: theme.surface,
      color: theme.text,
      cursor: "pointer",
      fontWeight: 900,
      lineHeight: "32px",
      textAlign: "center",
      userSelect: "none",
      flexShrink: 0,
    },
    menu: {
      position: "absolute",
      right: 8,
      top: 48,
      width: 160,
      borderRadius: 14,
      border: `1px solid ${theme.border}`,
      background: theme.surface,
      boxShadow: "0 12px 30px rgba(17,24,39,0.14)",
      overflow: "hidden",
      zIndex: 50,
    },
    menuItemDanger: {
      width: "100%",
      padding: "10px 12px",
      boxSizing: "border-box",
      cursor: "pointer",
      fontWeight: 900,
      fontSize: 13,
      color: "crimson",
      background: theme.surface,
      border: "none",
      textAlign: "left",
    },

    // ✅ 삭제 확인 팝업
    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.35)",
      display: confirmOpen ? "flex" : "none",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 200,
    },
    modal: {
      width: 360,
      borderRadius: 18,
      background: theme.surface,
      border: `1px solid ${theme.border}`,
      boxShadow: "0 18px 40px rgba(17,24,39,0.18)",
      padding: 16,
      boxSizing: "border-box",
    },
    modalTitle: { fontSize: 14, fontWeight: 900, color: theme.text },
    modalDesc: { marginTop: 8, fontSize: 12.5, fontWeight: 650, color: theme.muted, lineHeight: 1.4 },
    modalBtns: { display: "flex", gap: 10, marginTop: 14, justifyContent: "flex-end" },
    modalBtn: (primary) => ({
      height: 36,
      padding: "0 14px",
      borderRadius: 12,
      border: `1px solid ${primary ? theme.primary : theme.border}`,
      background: primary ? theme.primary : theme.surface,
      color: primary ? "white" : theme.text,
      fontWeight: 900,
      cursor: "pointer",
    }),
  };

  const closeConfirm = () => {
    setConfirmOpen(false);
    setConfirmTarget(null);
  };

  const openConfirmFor = (type, item) => {
    setConfirmTarget({ type, item });
    setConfirmOpen(true);
  };

  const confirmName = useMemo(() => {
    if (!confirmTarget) return "";
    if (confirmTarget.type === "memo") return confirmTarget.item?.title || "Untitled";
    if (confirmTarget.type === "chat") return confirmTarget.item?.chat_id || "Untitled";
    return "";
  }, [confirmTarget]);

  const confirmId = useMemo(() => {
    if (!confirmTarget) return "";
    if (confirmTarget.type === "memo") return confirmTarget.item?.file_id || "";
    if (confirmTarget.type === "chat") return confirmTarget.item?.chat_id || "";
    return "";
  }, [confirmTarget]);

  return (
    <>
      {/* ✅ 삭제 확인 팝업 */}
      <div
        style={styles.modalOverlay}
        onClick={() => {
          closeConfirm();
        }}
      >
        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalTitle}>삭제하시겠습니까?</div>
          <div style={styles.modalDesc}>
            {confirmTarget?.type === "memo" ? (
              <>
                메모: <b>{confirmName}</b>
                <br />
                삭제하면 복구할 수 없어요.
              </>
            ) : (
              <>
                채팅방: <b>{confirmName}</b>
                <br />
                삭제하면 복구할 수 없어요.
              </>
            )}
          </div>
          <div style={styles.modalBtns}>
            <button style={styles.modalBtn(false)} onClick={closeConfirm}>
              아니오
            </button>
            <button
              style={styles.modalBtn(true)}
              onClick={async () => {
                if (!confirmTarget) return;

                try {
                  // ✅ 타입별 실제 삭제 호출
                  if (confirmTarget.type === "memo") {
                    await onDeleteMemo?.(confirmTarget.item);
                  } else if (confirmTarget.type === "chat") {
                    await onDeleteChat?.(confirmId); // chat_id 전달
                  }
                } finally {
                  closeConfirm();
                  setMenuOpen(null);
                }
              }}
            >
              예
            </button>
          </div>
        </div>
      </div>

      <div style={styles.wrap}>
        <div style={styles.head}>
          <div style={styles.tabs}>
            <button style={styles.tabBtn(tab === "memos")} onClick={() => onChangeTab("memos")}>
              📚 메모
            </button>
            <button style={styles.tabBtn(tab === "chats")} onClick={() => onChangeTab("chats")}>
              💬 채팅방
            </button>
          </div>

          {loading ? <div style={styles.muted}>불러오는 중…</div> : null}
        </div>

        <div
          style={styles.body}
          onClick={() => {
            // ✅ 빈 공간 클릭 시 메뉴 닫기
            if (menuOpen) setMenuOpen(null);
          }}
        >
          {tab === "memos" ? (
            <>
              <button
                style={styles.btn(true)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!canUse) return onRequireLogin?.();
                  fileRef.current?.click();
                }}
              >
                ⬆️ 파일 업로드
              </button>

              <input
                ref={fileRef}
                type="file"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  onUploadMemoFile?.(f);
                }}
              />

              <div style={styles.hr} />

              {!canUse ? (
                <div style={styles.muted}>로그인 후 메모를 볼 수 있어.</div>
              ) : memos.length === 0 ? (
                <div style={styles.muted}>등록된 메모가 없어.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {memos.map((m) => {
                    const key = m.memo_id || m.file_id; // memo_id 우선
                    const open = menuOpen?.type === "memo" && menuOpen?.id === key;

                    return (
                      <div key={key} style={styles.row}>
                        <div
                          style={{ ...styles.item(false), ...styles.rowInner, cursor: "default" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(null);
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={styles.itemTitle}>{m.title || "Untitled"}</div>
                            <div style={styles.itemSub}>{m.file_id}</div>
                          </div>

                          <div
                            style={styles.ellipsisBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuOpen(open ? null : { type: "memo", id: key });
                            }}
                            title="메뉴"
                          >
                            ⋯
                          </div>
                        </div>

                        {open && (
                          <div
                            style={styles.menu}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <button
                              style={styles.menuItemDanger}
                              onClick={() => {
                                openConfirmFor("memo", m);
                              }}
                            >
                              🗑️ 삭제하기
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <>
              <button
                style={styles.btn(true)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!canUse) return onRequireLogin?.();
                  onCreateChat?.();
                }}
              >
                ➕ 채팅방 생성
              </button>

              <div style={styles.hr} />

              {!canUse ? (
                <div style={styles.muted}>로그인 후 채팅방을 사용할 수 있어.</div>
              ) : sortedChats.length === 0 ? (
                <div style={styles.muted}>채팅방이 없어. 위 버튼으로 만들어봐.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {sortedChats.map((c) => {
                    const id = c.chat_id;
                    const active = id === activeChatId;
                    const open = menuOpen?.type === "chat" && menuOpen?.id === id;

                    return (
                      <div key={id} style={styles.row}>
                        <div
                          style={{ ...styles.item(active), ...styles.rowInner }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(null);
                            onSelectChat?.(id);
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={styles.itemTitle}>{id}</div>
                            <div style={styles.itemSub}>클릭하면 대화 이력 로드</div>
                          </div>

                          <div
                            style={styles.ellipsisBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenuOpen(open ? null : { type: "chat", id });
                            }}
                            title="메뉴"
                          >
                            ⋯
                          </div>
                        </div>

                        {open && (
                          <div
                            style={styles.menu}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <button
                              style={styles.menuItemDanger}
                              onClick={() => {
                                openConfirmFor("chat", c);
                              }}
                            >
                              🗑️ 삭제하기
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}