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
      width: "100%",
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid rgba(255,255,255,0.12)",
      background:
        variant === "primary"
          ? "linear-gradient(180deg, rgba(76,110,245,0.55), rgba(76,110,245,0.25))"
          : "rgba(255,255,255,0.04)",
      color: "rgba(255,255,255,0.92)",
      cursor: busy ? "not-allowed" : "pointer",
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

  // 파일 선택창 열기
  const openPicker = () => fileRef.current?.click();

  // 업로드 + 임베딩 등록 실행
  const uploadAndRegister = async (pickedFile) => {
    if (!pickedFile || busy) return;
    if (!userId) {
      alert("userId가 없어 등록할 수 없어. 로그인/유저 설정을 확인해줘.");
      return;
    }
    // 디버깅
    console.log("[UploadPanel] uploadAndRegister start", { userId, name: pickedFile?.name });
    setBusy(true);
    try {
      console.log("[UploadPanel] calling uploadFile...");
      // 1) 파일 업로드
      const up = await uploadFile(pickedFile);
      console.log("[UploadPanel] uploadFile result:", up);

      // up 형태 방어 (file_id 없으면 바로 에러)
      if (!up?.file_id) {
        throw new Error(`uploadFile 응답에 file_id가 없어: ${JSON.stringify(up)}`);
      }

      console.log("[UploadPanel] calling registerMemo...", { file_id: up.file_id });
      // 2) 등록(임베딩 + VDB 저장)
      const reg = await registerMemo({
        user_id: userId,
        file_id: up.file_id,
        title: title || pickedFile.name,
      });
      console.log("[UploadPanel] registerMemo result:", reg);

      // reg 형태 방어 (ok 필드가 없을 수도 있으니 에러 필드 중심으로 처리)
      if (reg?.ok === false) {
        alert(`등록 실패: ${reg?.error || "알 수 없는 오류"}`);
        return;
      }
      if (reg?.error) {
        alert(`등록 실패: ${reg.error}`);
        return;
      }

      // 성공 처리
      onRegistered?.(reg);

      setTitle("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";

      const chunks = reg?.stored_chunks ?? reg?.chunks ?? "";
      alert(chunks !== "" ? `등록 완료: ${chunks} chunks` : "등록 완료!");
    } catch (err) {
      console.error("[UploadPanel] upload/register failed:", err);
      alert(`등록 중 오류가 발생했어: ${err?.message || String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  /**
   * 버튼 하나로:
   * - 파일 없으면: 파일 선택
   * - 파일 있으면: 업로드+등록
   */
  const onPrimaryClick = async () => {
    if (busy) return;
    if (!file) {
      openPicker();
      return;
    }
    await uploadAndRegister(file);
  };

  /**
   * 파일을 고른 직후, 바로 업로드+등록까지 자동으로 실행하고 싶으면:
   * - 아래에서 setFile 후 uploadAndRegister(selected) 호출
   */
  const onFileChange = async (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);

    // 선택만 하고 대기하고 싶으면 아래 2줄은 주석 처리
    if (selected) {
      await uploadAndRegister(selected);
    }
  };

  // 버튼 라벨/툴팁
  const buttonLabel = busy
    ? "등록 중..."
    : file
    ? "등록(임베딩) 실행"
    : "파일 선택 & 등록";

  const buttonTitle = !userId
    ? "userId가 없어 등록할 수 없어"
    : file
    ? "클릭하면 업로드 후 임베딩하여 VDB에 저장해"
    : "클릭하면 파일을 선택하고 바로 등록까지 진행해";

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
        onChange={onFileChange}
        // 같은 파일 다시 선택해도 onChange 타게 하고 싶으면 아래 추가도 가능:
        // onClick={(e) => (e.target.value = null)}
      />

      <div style={styles.row}>
        <button
          style={styles.btn("primary")}
          onClick={onPrimaryClick}
          disabled={busy || !userId}
          title={buttonTitle}
        >
          {buttonLabel}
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
