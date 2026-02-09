import { useTheme } from "../theme/ThemeContext";
import SettingsPanel from "./SettingsPanel";

export default function LeftSidebar({
  userId,
  onClickProfile,
  onClickMemos,
  onClickChats,
  onClickSettings,
  settingsActive,

  settingsOpen,
  themeId,
  themes,
  onSelectTheme,
  onHelp,
  onBugReport,
  supportEmail,
  versionLabel,
  onToast,
}) {
  const { theme } = useTheme();
  const loggedIn = !!userId;

  const iconSlot = (activeBg) => ({
    width: 52,
    height: 44,
    borderRadius: 16,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    userSelect: "none",
    background: activeBg || "transparent",
  });

  const circleIcon = (fill, opacity = 1) => ({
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
      {/* Profile */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div
          onClick={onClickProfile}
          title={loggedIn ? "Profile" : "로그인이 필요해요"}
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

          {/* ✅ 미로그인: 빨간 느낌표 뱃지 */}
          <div
            style={{
              position: "absolute",
              right: -2,
              top: -2,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: loggedIn ? theme.accent : "#EF4444",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              fontSize: 11,
              fontWeight: 900,
              border: `1px solid ${theme.border}`,
            }}
          >
            {loggedIn ? "MMC" : "!"}
          </div>
        </div>

        <div style={{ fontSize: 10.5, color: theme.muted }}>Profile</div>
      </div>

      {/* Memos */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div onClick={onClickMemos} style={iconSlot(`${theme.primary}1A`)} title="Memos">
          <div style={circleIcon(theme.primary, 1)}>📝</div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Memos</div>
      </div>

      {/* Chats */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div onClick={onClickChats} style={iconSlot(`${theme.accent}1F`)} title="Chats">
          <div style={circleIcon(theme.primary, 0.85)}>💬</div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Chats</div>
      </div>

      <div style={{ flex: 1 }} />

      {/* Settings */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative" }}>
        <div
          onClick={onClickSettings}
          style={iconSlot(settingsActive ? `${theme.primary}24` : "transparent")}
          title="Settings"
        >
          <div style={circleIcon(theme.primary, 1)}>⚙️</div>
        </div>
        <div style={{ fontSize: 10.5, color: theme.muted }}>Settings</div>

        <SettingsPanel
          open={settingsOpen}
          themeId={themeId}
          themes={themes}
          onSelectTheme={onSelectTheme}
          onHelp={onHelp}
          onBugReport={onBugReport}
          supportEmail={supportEmail}
          versionLabel={versionLabel}
          onToast={onToast}
        />
      </div>

      {/* ✅ 접속 사용자 표시: None */}
      <div style={{ fontSize: 11, color: "#9CA3AF" }} title="현재 사용자">
        {userId ?? "None"}
      </div>
    </div>
  );
}