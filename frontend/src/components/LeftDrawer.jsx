// src/components/LeftDrawer.jsx
import { useMemo, useRef } from "react";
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
}) {
  const { theme } = useTheme();
  const fileRef = useRef(null);

  const canUse = !!userId;

  const sortedChats = useMemo(() => {
    // chat_id: {user_id}_{num}_chat 형태라면 num 기준 정렬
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
  };

  return (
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

      <div style={styles.body}>
        {tab === "memos" ? (
          <>
            <button
              style={styles.btn(true)}
              onClick={() => {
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
                {memos.map((m) => (
                  <div key={m.file_id} style={styles.item(false)}>
                    <div style={styles.itemTitle}>{m.title || "Untitled"}</div>
                    <div style={styles.itemSub}>{m.file_id}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <button
              style={styles.btn(true)}
              onClick={() => {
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
                  return (
                    <div
                      key={id}
                      style={styles.item(active)}
                      onClick={() => onSelectChat?.(id)}
                    >
                      <div style={styles.itemTitle}>{id}</div>
                      <div style={styles.itemSub}>클릭하면 대화 이력 로드</div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
