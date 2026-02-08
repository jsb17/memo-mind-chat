// frontend/src/components/ModelSelector.jsx
import { useTheme } from "../theme/ThemeContext";

export default function ModelSelector({ currentModel, availableModels, open, onToggle, onSelect }) {
  const { theme } = useTheme();

  return (
    <div style={{ position: "relative", zIndex: 55 }}>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        onClick={onToggle}
        style={{
          width: 200,
          height: 32,
          borderRadius: 16,
          background: theme.bg,
          border: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 12px",
          boxSizing: "border-box",
          cursor: "pointer",
          userSelect: "none",
          gap: 8,
        }}
        title="사용할 LLM 모델 선택"
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: theme.accent,
            opacity: 0.85,
          }}
        />
        <div style={{ fontSize: 12.5, fontWeight: 700, color: theme.text }}>Model:</div>

        <div style={{ fontSize: 12.5, fontWeight: 800, color: theme.text, flex: 1, minWidth: 0 }}>
          <span
            style={{
              display: "inline-block",
              maxWidth: 110,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {currentModel || "model"}
          </span>
        </div>

        <div style={{ color: theme.muted, fontSize: 12 }}>▾</div>
      </div>

      {open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            right: 0,
            top: 38,
            width: 200,
            borderRadius: 16,
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            boxShadow: "0 10px 30px rgba(17,24,39,0.10)",
            padding: 8,
            boxSizing: "border-box",
            maxHeight: 220,
            overflow: "auto",
          }}
        >
          {availableModels.length === 0 ? (
            <div style={{ padding: 10, fontSize: 12, color: theme.muted }}>모델 목록 불러오는 중...</div>
          ) : (
            availableModels.map((m) => {
              const active = m === currentModel;
              return (
                <div
                  key={m}
                  onClick={() => onSelect(m)}
                  style={{
                    height: 30,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 10px",
                    cursor: "pointer",
                    background: active ? `${theme.primary}1A` : "transparent",
                    fontWeight: active ? 900 : 800,
                    color: theme.text,
                    fontSize: 12.5,
                  }}
                  title={m}
                >
                  {m}
                  {active && <span style={{ marginLeft: "auto", fontSize: 11.5, color: theme.primary }}>✓</span>}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}