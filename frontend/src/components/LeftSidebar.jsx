// frontend/src/components/LeftSidebar.jsx
import { useTheme } from "../theme/ThemeContext";

export default function LeftSidebar({
  userId,
  onClickProfile,
  onClickMemos,
  onClickChats,
  themeOpen,
  onToggleTheme,
  themeId,
  themes,
  onSelectTheme,
}) {
  const { theme } = useTheme();

  const pillBtn = {
    width: 52,
    height: 44,
    borderRadius: 16,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    userSelect: "none",
  };

  const iconCircle = (fill, opacity = 1) => ({
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: fill,
    opacity,
    display: "grid",
    placeItems: "center",
    color: "#fff",
    fontWeight: 900,
    fontSize: 14,
  });

  return (
    <div
      style={{
        width: 88,
        borderRadius: 18,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        padding: "14px 10px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        position: "relative",
      }}
    >
      {/* profile */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div
          onClick={onClickProfile}
          title="Profile"
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: theme.primary,
            position: "relative",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 12,
              transform: "translateX(-50%)",
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.95)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 26,
              transform: "translateX(-50%)",
              width: 28,
              height: 16,
              borderRadius: 999,
              border: "2px solid rgba(255,255,255,0.95)",
              borderBottom: "none",
              borderLeft: "none",
              borderRight: "none",
              opacity: 0.95,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -2,
              top: -2,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: theme.accent,
              display: "grid",
              placeItems: "center",
              color: theme.text,
              fontSize: 9,
              fontWeight: 900,
            }}
          >
            MMC
          </div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Profile</div>
      </div>

      {/* memos */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div onClick={onClickMemos} style={pillBtn} title="Memos">
          <div style={iconCircle(theme.primary, 1)}>📝</div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Memos</div>
      </div>

      {/* chats */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div onClick={onClickChats} style={pillBtn} title="Chats">
          <div style={iconCircle(theme.primary, 0.85)}>💬</div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Chats</div>
      </div>

      <div style={{ flex: 1 }} />

      {/* ✅ THEME 버튼 (사이드바 맨 아래) */}
      <div style={{ position: "relative", width: "100%", display: "grid", placeItems: "center" }}>
        <div
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onToggleTheme}
          title="Theme"
          style={{
            width: 52,
            height: 44,
            borderRadius: 16,
            border: `1px solid ${theme.border}`,
            background: theme.bg,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          🎨
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted, marginTop: 6 }}>Theme</div>

        {/* ✅ 테마 목록 드롭다운 */}
        {themeOpen && (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              left: 76,
              bottom: 0,
              width: 190,
              borderRadius: 14,
              background: theme.surface,
              border: `1px solid ${theme.border}`,
              boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
              padding: 8,
              zIndex: 80,
            }}
          >
            {themes.map((t) => {
              const active = t.id === themeId;
              return (
                <div
                  key={t.id}
                  onClick={() => onSelectTheme(t.id)}
                  style={{
                    height: 34,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0 10px",
                    cursor: "pointer",
                    background: active ? `${t.primary}1A` : "transparent",
                    fontWeight: active ? 900 : 800,
                    color: theme.text,
                    fontSize: 12.5,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: t.primary,
                      border: `1px solid ${t.border}`,
                    }}
                  />
                  {t.name}
                  {active && <span style={{ marginLeft: "auto" }}>✓</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ fontSize: 11, color: "#9CA3AF" }} title={`user: ${userId}`}>
        {String(userId).slice(0, 6)}
      </div>
    </div>
  );
}