import { useTheme } from "../theme/ThemeContext";

export default function SettingsPanel({
  open,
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
  if (!open) return null;

  const pill = (active, tint) => ({
    height: 34,
    padding: "0 14px",
    borderRadius: 17,
    border: active ? "none" : `1px solid ${theme.border}`,
    background: active ? tint : theme.bg,
    color: active ? "#fff" : theme.muted,
    fontWeight: 900,
    cursor: "pointer",
    userSelect: "none",
    display: "grid",
    placeItems: "center",
    fontSize: 12.5,
  });

  const listItem = {
    width: "100%",
    height: 54,
    borderRadius: 16,
    border: `1px solid ${theme.border}`,
    background: theme.bg,
    cursor: "pointer",
    padding: "0 14px",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  const arrow = (
    <span style={{ color: theme.muted, fontSize: 18, fontWeight: 900, lineHeight: 1 }}>›</span>
  );

  const themeLabel = (id) => (id === "strawberry" ? "딸기" : id === "mint" ? "민트" : "라벤더");

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: "absolute",
        left: 76, // ✅ 톱니바퀴 오른쪽
        bottom: 0, // ✅ 톱니바퀴 기준 수평 정렬
        width: 360,
        borderRadius: 22,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
        padding: 16,
        boxSizing: "border-box",
        zIndex: 90,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 950, color: theme.text }}>설정</div>

      {/* Theme */}
      <div style={{ marginTop: 18, fontSize: 12.5, fontWeight: 900, color: theme.text }}>테마</div>
      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => {
                onSelectTheme?.(t.id);
                onToast(`🎨 ${t.id} 테마가 적용되었습니다`);
            }}
            style={pill(t.id === themeId, t.primary)}
          >
            {themeLabel(t.id)}
          </button>
        ))}
      </div>

      {/* Help / Support */}
      <div style={{ marginTop: 22, fontSize: 12.5, fontWeight: 900, color: theme.text }}>
        도움말 / 지원
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
        <div
          style={listItem}
          onClick={() => {
            onHelp?.();
            onToast?.("📘 [도움말] (추가 예정)");
          }}
        >
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: theme.text }}>📘 도움말</div>
            <div style={{ fontSize: 12, color: theme.muted, marginTop: 6 }}>Memo Mind Chat의 사용법을 간단하게 설명합니다.</div>
          </div>
          {arrow}
        </div>

        <div
          style={listItem}
        //   onClick={mailTo}
          onClick={() => {
            onBugReport?.();
            onToast?.("🐞 버그 신고 시, 재현 단계와 화면을 보내주세요.");
          }}
        >
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: theme.text }}>🐞 문의 / 버그 신고</div>
            <div style={{ fontSize: 12, color: theme.muted, marginTop: 6 }}>{supportEmail}</div>
          </div>
          {arrow}
        </div>

      </div>

      {/* footer */}
      <div style={{ marginTop: 12, height: 1, background: theme.border }} />
      <div style={{ marginTop: 10, fontSize: 12, color: theme.muted }}>{versionLabel}</div>
    </div>
  );
}