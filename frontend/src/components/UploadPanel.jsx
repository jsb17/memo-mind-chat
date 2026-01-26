import { useRef, useState } from "react";
import { uploadFile, registerMemo } from "../api";

export default function UploadPanel({ userId, onRegistered }) {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const styles = {
    card: {
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 14,
      padding: 12,
      background: "rgba(255,255,255,0.02)",
    },
    h3: { margin: 0, fontSize: 13, fontWeight: 800 },
    sub: { marginTop: 6, fontSize: 12, opacity: 0.65, lineHeight: 1.4 },
    row: { display: "flex", gap: 8, marginTop: 10 },
    input: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.10)",
      background: "rgba(0,0,0,0.25)",
      color: "rgba(255,255,255,0.92)",
      outline: "none",
    },
    btn: (variant) => ({
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.12)",
      background:
        variant === "primary"
          ? "linear-gradient(180deg, rgba(76,110,245,0.55), rgba(76,110,245,0.25))"
          : "rgba(255,255,255,0.04)",
      color: "rgba(255,255,255,0.92)",
      cursor: "pointer",
      fontWeight: 700,
      whiteSpace: "nowrap",
      opacity: busy ? 0.6 : 1,
    }),
    pill: {
      marginTop: 10,
      fontSize: 12,
      opacity: 0.75,
      padding: "8px 10px",
      borderRadius: 999,
      border: "1px solid rgba(255,255,255,0.10)",
      background: "rgba(255,255,255,0.03)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    hiddenFile: { display: "none" },
  };

  const onPick = () => fileRef.current?.click();

  const onUploadAndRegister = async () => {
    if (!file || busy) return;
    setBusy(true);
    try {
      const up = await uploadFile(file);
      const reg = await registerMemo({
        user_id: userId,
        file_id: up.file_id,
        title: title || file.name,
      });

      if (!reg.ok) {
        alert(`등록 실패: ${reg.error}`);
      } else {
        onRegistered?.(reg);
        setTitle("");
        setFile(null);
        if (fileRef.current) fileRef.current.value = "";
        alert(`등록 완료: ${reg.stored_chunks} chunks`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div style={styles.h3}>업로드 & 등록</div>
          <div style={styles.sub}>txt/md 기준. 등록 시 임베딩 후 VDB에 저장돼.</div>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        style={styles.hiddenFile}
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <div style={styles.row}>
        <button style={styles.btn()} onClick={onPick} disabled={busy}>
          파일 선택
        </button>
        <button
          style={styles.btn("primary")}
          onClick={onUploadAndRegister}
          disabled={!file || busy}
          title={!file ? "파일을 먼저 선택해줘" : ""}
        >
          {busy ? "등록 중..." : "등록(임베딩)"}
        </button>
      </div>

      <div style={{ marginTop: 10 }}>
        <input
          style={styles.input}
          placeholder="메모 제목(선택) — 비우면 파일명"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={busy}
        />
      </div>

      <div style={styles.pill}>
        {file ? `선택됨: ${file.name}` : "선택된 파일 없음"}
      </div>
    </div>
  );
}