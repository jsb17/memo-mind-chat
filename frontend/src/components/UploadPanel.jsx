import { useState } from "react";
import { uploadFile, registerMemo } from "../api";

export default function UploadPanel({ userId, onRegistered }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");

  const onUploadAndRegister = async () => {
    if (!file) return;
    const up = await uploadFile(file);
    const reg = await registerMemo({ user_id: userId, file_id: up.file_id, title: title || file.name });
    onRegistered?.(reg);
    alert(reg.ok ? `등록 완료: ${reg.stored_chunks} chunks` : `실패: ${reg.error}`);
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
      <h3>메모 업로드/등록</h3>
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <div style={{ marginTop: 8 }}>
        <input
          placeholder="제목(선택)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: "100%" }}
        />
      </div>
      <button style={{ marginTop: 8 }} onClick={onUploadAndRegister}>
        업로드 + 등록(임베딩)
      </button>
    </div>
  );
}