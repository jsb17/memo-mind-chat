import { useEffect, useMemo, useRef, useState } from "react";
import { chatStream } from "../api";
import { useTheme } from "../theme/ThemeContext";

export default function ChatPanel({ userId, chatId }) {
  const { theme } = useTheme();

  const [msg, setMsg] = useState("");
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  // primary 투명 배경(연한색)
  const userBg = useMemo(() => `${theme.primary}1A`, [theme.primary]);

  const styles = useMemo(
    () => ({
      wrap: { height: "100%", display: "flex", flexDirection: "column", minWidth: 0 },

      // ✅ 배경 하얀색
      messages: { flex: 1, minHeight: 0, overflow: "auto", padding: 16, background: "#fff" },

      row: (role) => ({
        display: "flex",
        justifyContent: role === "user" ? "flex-end" : "flex-start",
        marginBottom: 10,
      }),

      // ✅ 말풍선 (user=연한 primary / assistant=흰 배경 + primary 테두리)
      bubble: (role) => {
        const isUser = role === "user";
        return {
          maxWidth: "78%",
          padding: "10px 12px",
          borderRadius: 14,
          border: isUser ? `1px solid ${userBg}` : `1px solid ${theme.primary}`,
          background: isUser ? userBg : "#FFFFFF",
          color: theme.text,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
        };
      },

      composer: {
        borderTop: `1px solid ${theme.border}`,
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
        border: `1px solid ${theme.border}`,
        background: "#ffffff",
        color: theme.text,
        outline: "none",
      },

      // ✅ 전송 버튼: 진한 primary
      send: {
        padding: "12px 14px",
        borderRadius: 14,
        border: `1px solid ${theme.primary}`,
        background: theme.primary,
        color: "#fff",
        fontWeight: 900,
        cursor: busy ? "not-allowed" : "pointer",
        whiteSpace: "nowrap",
      },

      helper: { fontSize: 12, color: theme.muted, padding: "0 16px 10px" },

      // ✅ 첫 화면 안내: 배경/테두리 모두 하얀색
      emptyWrap: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "#fff",
      },
      promptBubble: {
        maxWidth: 520,
        padding: "14px 14px",
        borderRadius: 16,
        border: "1px solid #FFFFFF",
        background: "#FFFFFF",
        color: theme.text,
        lineHeight: 1.6,
        boxShadow: "none",
      },
      promptTitle: { fontWeight: 900, marginBottom: 6 },
    }),
    [busy, theme, userBg]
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

    // 2) assistant placeholder
    let current = "";
    setLogs((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      await chatStream(
        { user_id: userId, chat_id: chatId, message: content, top_k: 5 },
        (delta) => {
          current += delta;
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

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const sendDisabled = busy || !msg.trim();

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
        <button
          style={{
            ...styles.send,
            opacity: sendDisabled ? 0.55 : 1,
            cursor: sendDisabled ? "not-allowed" : styles.send.cursor,
          }}
          onClick={() => send()}
          disabled={sendDisabled}
        >
          {busy ? "생성 중" : "전송"}
        </button>
      </div>
    </div>
  );
}