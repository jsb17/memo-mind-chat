// frontend/src/components/ClickCatcher.jsx
export default function ClickCatcher({ show, onClick }) {
  if (!show) return null;
  return (
    <div
      onMouseDown={onClick}
      style={{
        position: "fixed",
        inset: 0,
        background: "transparent",
        zIndex: 40,
      }}
    />
  );
}