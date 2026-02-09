import { useTheme } from "../theme/ThemeContext";

export default function LeftDrawer({ tab, onChangeTab, userId, memos, chats, loading, onRequireLogin }) {
  const { theme } = useTheme();
  const loggedIn = !!userId;

  const tabBtn = (active) => ({
    width: 92,
    height: 34,
    borderRadius: 17,
    cursor: "pointer",
    border: active ? `1px solid ${theme.primary}` : `1px solid ${theme.border}`,
    background: active ? theme.primary : theme.bg,
    color: active ? "#fff" : theme.muted,
    fontWeight: active ? 900 : 800,
    fontSize: 13,
    display: "grid",
    placeItems: "center",
    userSelect: "none",
  });

  const card = {
    borderRadius: 18,
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    padding: 14,
  };

  const itemCard = {
    borderRadius: 18,
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    padding: 14,
    cursor: "pointer",
  };

  const emptyGate = (
    <div style={card}>
      <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>⚠️ 로그인이 필요해요</div>
      <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5, lineHeight: 1.5 }}>
        {tab === "memos" ? "메모 목록을 보려면 로그인해줘." : "채팅 목록을 보려면 로그인해줘."}
      </div>
      <button
        onClick={() => onRequireLogin?.()}
        style={{
          marginTop: 12,
          height: 38,
          borderRadius: 14,
          border: `1px solid ${theme.primary}`,
          background: theme.primary,
          color: "#fff",
          fontWeight: 900,
          cursor: "pointer",
          width: "100%",
        }}
      >
        프로필에서 로그인하기
      </button>
    </div>
  );

  return (
    <div
      style={{
        width: 320,
        borderRadius: 24,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.08)",
        padding: 16,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 900, color: theme.text }}>관리</div>

      <div style={{ display: "flex", gap: 8 }}>
        <div style={tabBtn(tab === "memos")} onClick={() => onChangeTab("memos")}>
          Memos
        </div>
        <div style={tabBtn(tab === "chats")} onClick={() => onChangeTab("chats")}>
          Chats
        </div>
      </div>

      <div
        style={{
          height: 40,
          borderRadius: 16,
          background: theme.bg,
          border: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 12px",
          boxSizing: "border-box",
          color: theme.muted,
          fontSize: 13,
        }}
      >
        <div>검색: 제목/태그…</div>
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: theme.accent,
            opacity: 0.22,
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 4 }}>
        {!loggedIn ? (
          emptyGate
        ) : loading ? (
          <div style={card}>
            <div style={{ color: theme.muted, fontSize: 12.5 }}>목록 불러오는 중...</div>
          </div>
        ) : tab === "memos" ? (
          <>
            {memos?.length ? (
              memos.map((m) => (
                <div key={m.id ?? m.title} style={itemCard} title={m.title}>
                  <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>📝 {m.title}</div>
                  {m.subtitle ? (
                    <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>{m.subtitle}</div>
                  ) : null}
                </div>
              ))
            ) : (
              <div style={card}>
                <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>메모가 없어요</div>
                <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                  파일을 업로드/등록하면 여기에 표시돼요.
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {chats?.length ? (
              chats.map((c) => (
                <div key={c.id ?? c.title} style={itemCard} title={c.title}>
                  <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>💬 {c.title}</div>
                  {c.subtitle ? (
                    <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>{c.subtitle}</div>
                  ) : null}
                </div>
              ))
            ) : (
              <div style={card}>
                <div style={{ fontWeight: 900, color: theme.text, fontSize: 14 }}>채팅방이 없어요</div>
                <div style={{ marginTop: 6, color: theme.muted, fontSize: 12.5 }}>
                  새 채팅을 만들면 여기에 표시돼요.
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}