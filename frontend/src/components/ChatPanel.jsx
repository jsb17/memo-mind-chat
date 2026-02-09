import { useEffect, useMemo, useRef, useState } from "react";
import { chatStream } from "../api";
import { useTheme } from "../theme/ThemeContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatPanel({ userId, chatId, onRequireLogin }) {
  const { theme } = useTheme();

  const [msg, setMsg] = useState("");
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  const loggedIn = !!userId;
  const userBg = useMemo(() => `${theme.primary}1A`, [theme.primary]);

  const styles = useMemo(
    () => ({
      wrap: { height: "100%", display: "flex", flexDirection: "column", minWidth: 0 },
      messages: { flex: 1, minHeight: 0, overflow: "auto", padding: 16, background: "#fff" },

      row: (role) => ({
        display: "flex",
        justifyContent: role === "user" ? "flex-end" : "flex-start",
        marginBottom: 10,
      }),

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
          whiteSpace: "normal", 
          overflowWrap: "anywhere", 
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

      loginGate: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "#fff",
      },
      loginCard: {
        width: "min(560px, 92%)",
        borderRadius: 18,
        border: `1px solid ${theme.border}`,
        background: "#fff",
        padding: 16,
        boxSizing: "border-box",
      },
      loginTitle: { fontSize: 14, fontWeight: 900, color: theme.text },
      loginDesc: { marginTop: 6, fontSize: 12.5, color: theme.muted, lineHeight: 1.5 },
    }),
    [busy, theme, userBg]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const send = async (text) => {
    if (!loggedIn) {
      onRequireLogin?.();
      return;
    }

    const content = (text ?? msg).trim();
    if (!content || busy) return;

    setBusy(true);
    setMsg("");

    setLogs((prev) => [...prev, { role: "user", content }]);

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

  const sendDisabled = busy || !msg.trim() || !loggedIn;

  // ✅ 미로그인: 채팅 화면 자체에 로그인 필요 문구
  if (!loggedIn) {
    return (
      <div style={styles.wrap}>
        <div style={styles.loginGate}>
          <div style={styles.loginCard}>
            <div style={styles.loginTitle}>⚠️ 로그인이 필요해요</div>
            <div style={styles.loginDesc}>
              채팅을 사용하려면 왼쪽 상단 <b>Profile</b>에서 사용자 ID로 로그인해줘.
              <br />
              (미로그인 상태에서는 채팅/메모 기능이 비활성화돼요)
            </div>
          </div>
        </div>

        <div style={styles.helper}>Enter: 전송 · Shift+Enter: 줄바꿈</div>

        <div style={styles.composer}>
          <input
            style={styles.input}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => onRequireLogin?.()}
            placeholder={"로그인 후 질문을 입력하세요"}
            disabled
          />
          <button
            style={{ ...styles.send, opacity: 0.55, cursor: "not-allowed" }}
            onClick={() => onRequireLogin?.()}
            disabled
          >
            전송
          </button>
        </div>
      </div>
    );
  }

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
              {/* <div style={styles.bubble(l.role)}>{l.content}</div> */}
              <div style={styles.bubble(l.role)}>
                {/* <ReactMarkdown remarkPlugins={[remarkGfm]}> */}
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ inline, children, ...props }) {
                      return inline ? (
                        <code style={{ padding: "2px 6px", borderRadius: 8, background: `${theme.bg}`, border: `1px solid ${theme.border}` }} {...props}>
                          {children}
                        </code>
                      ) : (
                        <pre style={{ padding: 12, borderRadius: 14, background: theme.bg, border: `1px solid ${theme.border}`, overflow: "auto" }}>
                          <code {...props}>{children}</code>
                        </pre>
                      );
                    },
                  }}
                >
                  {l.content}
                </ReactMarkdown>
              </div>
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
          onFocus={() => {
            // 로그인 상태지만, 사용법 힌트 토스트를 원하면 여기서도 가능
          }}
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