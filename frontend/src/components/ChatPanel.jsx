import { useEffect, useMemo, useRef, useState } from "react";
import { chatStream } from "../api";

export default function ChatPanel({ userId, chatId }) {
  const [msg, setMsg] = useState("");
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  const styles = useMemo(
    () => ({
      wrap: { height: "100%", display: "flex", flexDirection: "column", minWidth: 0 },
      messages: { flex: 1, minHeight: 0, overflow: "auto", padding: 16, background: "#fff" },
      row: (role) => ({
        display: "flex",
        justifyContent: role === "user" ? "flex-end" : "flex-start",
        marginBottom: 10,
      }),
      bubble: (role) => ({
        maxWidth: "78%",
        padding: "10px 12px",
        borderRadius: 14,
        border: "1px solid rgba(15, 23, 42, 0.10)",
        background: role === "user" ? "rgba(59, 130, 246, 0.10)" : "rgba(15, 23, 42, 0.03)",
        color: "#0f172a",
        lineHeight: 1.5,
        whiteSpace: "pre-wrap",
      }),
      composer: {
        borderTop: "1px solid rgba(15, 23, 42, 0.08)",
        padding: 12,
        display: "flex",
        gap: 10,
        alignItems: "center",
        background: "#ffffff",
      },
      input: {
        flex: 1,
        padding: "12px 12px",
        borderRadius: 14,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "#ffffff",
        color: "#0f172a",
        outline: "none",
      },
      send: {
        padding: "12px 14px",
        borderRadius: 14,
        border: "1px solid rgba(15, 23, 42, 0.12)",
        background: "rgba(15, 23, 42, 0.03)",
        color: "#0f172a",
        fontWeight: 900,
        cursor: "pointer",
        opacity: busy ? 0.6 : 1,
        whiteSpace: "nowrap",
      },
      helper: { fontSize: 12, color: "rgba(15, 23, 42, 0.65)", padding: "0 16px 10px" },
      // ✅ 첫 화면 말풍선
      emptyWrap: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      },
      promptBubble: {
        maxWidth: 520,
        padding: "14px 14px",
        borderRadius: 16,
        border: "1px solid rgba(15, 23, 42, 0.10)",
        background: "rgba(15, 23, 42, 0.03)",
        color: "#0f172a",
        lineHeight: 1.6,
      },
      promptTitle: { fontWeight: 900, marginBottom: 6 },
    }),
    [busy]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const send = async (text) => {
    const content = (text ?? msg).trim();
    if (!content || busy) return;

    setBusy(true);
    setMsg("");

    // 1) 유저 메시지 추가
    setLogs((prev) => [...prev, { role: "user", content }]);

    // 2) 어시스턴트 스트리밍용 placeholder 추가 (빈 답변)
    const assistantIndex = logs.length + 1; // user push 후 assistant 자리(대략). 안전하게는 아래처럼 업데이트로 처리
    let current = "";

    setLogs((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      await chatStream(
        { user_id: userId, chat_id: chatId, message: content, top_k: 5 },
        (delta) => {
          current += delta;
          // 마지막 assistant bubble을 계속 갱신
          setLogs((prev) => {
            const next = [...prev];
            for (let i = next.length - 1; i >= 0; i--) {
              if (next[i].role === "assistant") {
                next[i] = { ...next[i], content: current };
                break;
              }
            }
            return next;
          });
        }
      );
    } catch (e) {
      setLogs((prev) => {
        const next = [...prev];
        for (let i = next.length - 1; i >= 0; i--) {
          if (next[i].role === "assistant") {
            next[i] = { ...next[i], content: "에러가 났어. 백엔드/네트워크 상태를 확인해줘!" };
            break;
          }
        }
        return next;
      });
    } finally {
      setBusy(false);
    }
  };

  // Enter=전송, Shift+Enter=줄바꿈
  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div style={styles.wrap}>
      {logs.length === 0 ? (
        <div style={styles.emptyWrap}>
          <div style={styles.promptBubble}>
            <div style={styles.promptTitle}>질문을 입력해줘 🙂</div>
            메모를 등록해두면, 그 내용을 찾아서 더 정확하게 답변해줄게.
          </div>
        </div>
      ) : (
        <div style={styles.messages}>
          {logs.map((l, i) => (
            <div key={i} style={styles.row(l.role)}>
              <div style={styles.bubble(l.role)}>{l.content}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}

      <div style={styles.helper}>Enter: 전송 · Shift+Enter: 줄바꿈</div>

      <div style={styles.composer}>
        <input
          style={styles.input}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={busy ? "답변 생성 중..." : "질문을 입력하세요"}
          disabled={busy}
        />
        <button style={styles.send} onClick={() => send()} disabled={busy || !msg.trim()}>
          {busy ? "생성 중" : "전송"}
        </button>
      </div>
    </div>
  );
}