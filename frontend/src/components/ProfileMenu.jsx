import { useTheme } from "../theme/ThemeContext";

export default function ProfileMenu({
  open,
  userId,
  loginUserId,
  setLoginUserId,
  onLogin,
  onLogout,

  showAddUser,
  onToggleAddUser,
  newUserId,
  setNewUserId,
  registerError,
  registerLoading,
  onRegisterUser,

  userExistsError,
  setUserExistsError,

  onClose,
}) {
  const { theme } = useTheme();
  if (!open) return null;

  const loggedIn = !!userId;

  const card = {
    position: "absolute",
    left: 16 + 88 + 16,
    top: 16 + 10,
    width: 260,
    borderRadius: 16,
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
    padding: 12,
    boxSizing: "border-box",
    zIndex: 60,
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

  const btn = (primary = false, disabled = false) => ({
    width: "100%",
    height: 34,
    borderRadius: 12,
    border: primary ? `1px solid ${theme.primary}` : `1px solid ${theme.border}`,
    background: primary ? theme.primary : "#fff",
    color: primary ? "#fff" : theme.text,
    fontWeight: 900,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.55 : 1,
  });

  return (
    <div onMouseDown={(e) => e.stopPropagation()} style={card}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 12.5, fontWeight: 900, color: theme.text }}>계정</div>
        <button
          onClick={onClose}
          style={{ border: "none", background: "transparent", cursor: "pointer", color: theme.muted, fontWeight: 900 }}
          title="닫기"
        >
          ✕
        </button>
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: theme.muted }}>
        현재 사용자: <b style={{ color: theme.text }}>{userId ?? "None"}</b>
      </div>

      {/* ✅ 로그인 */}
      <div style={{ marginTop: 10 }}>
        <div style={{ fontSize: 12, color: theme.muted, marginBottom: 6 }}>로그인</div>
        <input
          style={input}
          value={loginUserId}
          onChange={(e) => {setLoginUserId(e.target.value); setUserExistsError?.("");}}
          placeholder="사용자 ID 입력"
        />
        {userExistsError && <div style={{ fontSize: 12, color: "crimson", marginTop: 6 }}>{userExistsError}</div>}
        <button style={{ ...btn(true), marginTop: 8 }} onClick={onLogin}>
          🔐 로그인
        </button>

        {loggedIn && (
          <button style={{ ...btn(false), marginTop: 8 }} onClick={onLogout}>
            로그아웃
          </button>
        )}
      </div>

      {/* ✅ 사용자 추가(등록) */}
      <div style={{ marginTop: 12, borderTop: `1px solid ${theme.border}`, paddingTop: 12 }}>
        <button style={btn(false)} onClick={onToggleAddUser}>
          👤 사용자 추가
        </button>

        {showAddUser && (
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 12, color: theme.muted, marginBottom: 6 }}>새 사용자 ID</div>
            <input
              style={input}
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              placeholder="예: sebang123"
            />
            {registerError && <div style={{ fontSize: 12, color: "crimson", marginTop: 6 }}>{registerError}</div>}
            <button
              style={{ ...btn(true, registerLoading), marginTop: 8 }}
              onClick={onRegisterUser}
              disabled={registerLoading}
            >
              {registerLoading ? "등록 중..." : "등록 후 로그인"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}