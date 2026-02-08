// frontend/src/components/ProfileMenu.jsx
import { useTheme } from "../theme/ThemeContext";

export default function ProfileMenu({
  open,
  anchor = "leftTop",
  userId,
  onLogin,
  showAddUser,
  onToggleAddUser,
  newUserId,
  setNewUserId,
  registerError,
  registerLoading,
  onRegisterUser,
  switchUserId,
  setSwitchUserId,
  onSwitchUser,
  onClose,
}) {
  const { theme } = useTheme();

  if (!open) return null;

  const pos =
    anchor === "leftTop"
      ? { position: "absolute", left: 16 + 88 + 16, top: 16 + 10 } // 사이드바 오른쪽 위쯤
      : { position: "absolute", right: 16, top: 16 };

  const btn = {
    width: "100%",
    height: 32,
    borderRadius: 14,
    background: theme.bg,
    border: `1px solid ${theme.border}`,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: "0 12px",
    boxSizing: "border-box",
    fontWeight: 800,
    color: theme.text,
    fontSize: 12.5,
  };

  const input = {
    width: "100%",
    height: 34,
    borderRadius: 10,
    border: `1px solid ${theme.border}`,
    padding: "0 10px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: 12,
    background: "#fff",
    color: theme.text,
  };

  const primaryBtn = {
    height: 34,
    borderRadius: 10,
    border: `1px solid ${theme.primary}`,
    cursor: registerLoading ? "not-allowed" : "pointer",
    background: registerLoading ? `${theme.primary}66` : theme.primary,
    color: "#fff",
    fontWeight: 900,
  };

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        ...pos,
        width: 240,
        borderRadius: 16,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
        padding: 12,
        boxSizing: "border-box",
        zIndex: 60,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 12.5, fontWeight: 900, color: theme.text }}>계정</div>
        <button
          onClick={onClose}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: theme.muted,
            fontWeight: 900,
          }}
          title="닫기"
        >
          ✕
        </button>
      </div>

      <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
        <button style={btn} onClick={onLogin}>
          🔐 로그인
        </button>

        <button style={btn} onClick={onToggleAddUser}>
          👤 사용자 추가
        </button>

        <div style={{ marginTop: 6, fontSize: 12, color: theme.muted }}>
          현재 사용자: <b style={{ color: theme.text }}>{userId}</b>
        </div>

        {showAddUser && (
          <div style={{ marginTop: 6, display: "grid", gap: 8 }}>
            <input
              style={input}
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              placeholder="새 사용자 ID"
            />

            {registerError && <div style={{ fontSize: 12, color: "crimson" }}>{registerError}</div>}

            <button onClick={onRegisterUser} disabled={registerLoading} style={primaryBtn}>
              {registerLoading ? "등록 중..." : "등록"}
            </button>
          </div>
        )}

        <div style={{ marginTop: 8, borderTop: `1px solid ${theme.border}`, paddingTop: 10 }}>
          <div style={{ fontSize: 12, color: theme.muted, marginBottom: 6 }}>현재 사용자 변경</div>
          <input
            style={input}
            value={switchUserId}
            onChange={(e) => setSwitchUserId(e.target.value)}
            placeholder="기존 사용자 ID 입력"
          />
          <button
            style={{
              ...btn,
              marginTop: 8,
              justifyContent: "center",
              background: "#fff",
            }}
            onClick={onSwitchUser}
            title="입력한 ID로 현재 사용자 변경"
          >
            이 ID로 접속하기
          </button>
          <div style={{ marginTop: 6, fontSize: 11.5, color: theme.muted }}>
            * 서버 등록 여부는 확인하지 않고, 현재 사용자만 바꿔요.
          </div>
        </div>
      </div>
    </div>
  );
}