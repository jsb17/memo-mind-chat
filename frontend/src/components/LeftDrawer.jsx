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

  // ✅ 메모 삭제
  onDeleteMemo,

  // ✅ 채팅방 삭제
  onDeleteChat,

  // ✅ 채팅방 지침 (조회/저장)
  onGetChatInstruction,
  onSaveChatInstruction,
}) {
  const { theme } = useTheme();
  const fileRef = useRef(null);

  const canUse = !!userId;

  // { type: "memo" | "chat", id: string } | null
  const [menuOpen, setMenuOpen] = useState(null);

  // ✅ 메모 삭제 확인 모달
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetMemo, setTargetMemo] = useState(null);

  // ✅ 채팅방 지침 모달
  const [instrOpen, setInstrOpen] = useState(false);
  const [instrChatId, setInstrChatId] = useState(null);
  const [instrText, setInstrText] = useState("");
  const [instrLoading, setInstrLoading] = useState(false);

  // ✅ 자동 편집: 기본은 false, 입력창 클릭(포커스)하면 true
  const [instrEditing, setInstrEditing] = useState(false);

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
      width: 180,
      borderRadius: 14,
      border: `1px solid ${theme.border}`,
      background: theme.surface,
      boxShadow: "0 12px 30px rgba(17,24,39,0.14)",
      overflow: "hidden",
      zIndex: 50,
    },
    menuItem: {
      width: "100%",
      padding: "10px 12px",
      boxSizing: "border-box",
      cursor: "pointer",
      fontWeight: 900,
      fontSize: 13,
      color: theme.text,
      background: theme.surface,
      border: "none",
      textAlign: "left",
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

    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.35)",
      display: "none",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 200,
    },
    modal: {
      width: 420,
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
    modalBtn: (primary, disabled = false) => ({
      height: 36,
      padding: "0 14px",
      borderRadius: 12,
      border: `1px solid ${primary ? theme.primary : theme.border}`,
      background: disabled ? `${theme.border}` : primary ? theme.primary : theme.surface,
      color: disabled ? theme.muted : primary ? "white" : theme.text,
      fontWeight: 900,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.8 : 1,
    }),

    ta: {
      width: "100%",
      height: 160,
      marginTop: 10,
      borderRadius: 14,
      border: `1px solid ${theme.border}`,
      padding: 12,
      boxSizing: "border-box",
      background: theme.surface,
      color: theme.text,
      outline: "none",
      resize: "none",
      fontSize: 13,
      lineHeight: 1.5,
      fontWeight: 650,
    },

    // ✅ 편집 가능/불가 시 안내 텍스트
    hint: {
      marginTop: 8,
      fontSize: 12,
      color: theme.muted,
      fontWeight: 650,
    },
  };

  // ✅ 메모 삭제 모달 닫기
  const closeConfirm = () => {
    setConfirmOpen(false);
    setTargetMemo(null);
  };

  // ✅ 채팅방 지침 모달 열기
  const openInstructionModal = async (chat_id) => {
    setInstrOpen(true);
    setInstrChatId(chat_id);
    setInstrText("");
    setInstrLoading(true);
    setInstrEditing(false); // ✅ 열릴 때는 기본 잠금(클릭하면 자동 편집)

    try {
      const txt = await onGetChatInstruction?.(chat_id);
      setInstrText((txt || "").toString());
    } catch {
      setInstrText("");
    } finally {
      setInstrLoading(false);
    }
  };

  const closeInstructionModal = () => {
    setInstrOpen(false);
    setInstrChatId(null);
    setInstrText("");
    setInstrLoading(false);
    setInstrEditing(false);
  };

  return (
    <>
      {/* ✅ 메모 삭제 확인 팝업 */}
      <div style={{ ...styles.modalOverlay, display: confirmOpen ? "flex" : "none" }} onClick={closeConfirm}>
        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalTitle}>삭제하시겠습니까?</div>
          <div style={styles.modalDesc}>
            메모: <b>{targetMemo?.title || "Untitled"}</b>
            <br />
            삭제하면 복구할 수 없어요.
          </div>
          <div style={styles.modalBtns}>
            <button style={styles.modalBtn(false)} onClick={closeConfirm}>
              아니오
            </button>
            <button
              style={styles.modalBtn(true)}
              onClick={async () => {
                if (!targetMemo) return;
                try {
                  await onDeleteMemo?.(targetMemo);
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

      {/* ✅ 채팅방 지침 모달 */}
      <div
        style={{ ...styles.modalOverlay, display: instrOpen ? "flex" : "none" }}
        onClick={closeInstructionModal}
      >
        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalTitle}>채팅방 지침</div>
          <div style={styles.modalDesc}>
            채팅방: <b>{instrChatId || "-"}</b>
            <br />
            이 지침은 해당 채팅방의 <b>chat_instruction</b>에 저장돼요.
          </div>

          <textarea
            style={{ ...styles.ta, opacity: instrLoading ? 0.6 : 1 }}
            value={instrText}
            onChange={(e) => setInstrText(e.target.value)}
            placeholder="예) 너는 내 개인 기술 메모를 기반으로 답해줘. 답변은 한국어로, 비전문가도 이해하기 쉽게."
            readOnly={instrLoading || !instrEditing}
            onFocus={() => {
              // ✅ 입력창 클릭/포커스 시 자동 편집 가능
              if (!instrLoading) setInstrEditing(true);
            }}
            onClick={() => {
              if (!instrLoading) setInstrEditing(true);
            }}
          />

          <div style={styles.hint}>
            {instrLoading
              ? "불러오는 중…"
              : instrEditing
              ? "편집 중입니다. 저장을 누르면 적용돼요."
              : "입력창을 클릭하면 바로 수정할 수 있어요."}
          </div>

          <div style={styles.modalBtns}>
            <button style={styles.modalBtn(false)} onClick={closeInstructionModal}>
              닫기
            </button>

            <button
              style={styles.modalBtn(true, instrLoading || !instrChatId)}
              onClick={async () => {
                if (instrLoading || !instrChatId) return;

                try {
                  setInstrLoading(true);
                  await onSaveChatInstruction?.(instrChatId, instrText);
                  // ✅ 저장 성공하면 모달 자동 닫기
                  closeInstructionModal();
                } finally {
                  setInstrLoading(false);
                }
              }}
            >
              💾 저장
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
                    const key = m.memo_id || m.file_id;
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
                          <div style={styles.menu} onClick={(e) => e.stopPropagation()}>
                            <button
                              style={styles.menuItemDanger}
                              onClick={() => {
                                setTargetMemo(m);
                                setConfirmOpen(true);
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
                          <div style={styles.menu} onClick={(e) => e.stopPropagation()}>
                            <button
                              style={styles.menuItem}
                              onClick={async () => {
                                setMenuOpen(null);
                                await openInstructionModal(id);
                              }}
                            >
                              📝 채팅방 지침
                            </button>

                            <button
                              style={styles.menuItemDanger}
                              onClick={() => {
                                setMenuOpen(null);
                                onDeleteChat?.(id);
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