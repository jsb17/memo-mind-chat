import { useEffect, useMemo, useRef, useState } from "react";
import { chatStream } from "../api";
import { useTheme } from "../theme/ThemeContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";


export default function ChatPanel({
  userId,
  chatId,
  logs = [],
  setLogs,
  ensureChatAndGetId,
  markChatReadyForLoad,
  onRequireLogin,
}) {
  const { theme } = useTheme();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  const loggedIn = !!userId;
  const userBg = useMemo(() => `${theme.primary}1A`, [theme.primary]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, busy]);

  const styles = useMemo(() => {
    return {
      wrap: { height: "100%", display: "flex", flexDirection: "column" },
      list: { flex: 1, minHeight: 0, overflow: "auto", padding: 16, boxSizing: "border-box" },
      row: (role) => ({ display: "flex", justifyContent: role === "user" ? "flex-end" : "flex-start", marginBottom: 10 }),
      bubble: (role) => ({
        maxWidth: "78%",
        padding: "10px 12px",
        borderRadius: 16,
        border: `1px solid ${theme.border}`,
        background: role === "user" ? userBg : theme.surface,
        color: theme.text,
        whiteSpace: "normal", 
        overflowWrap: "anywhere", 
        lineHeight: 1.55,
      }),
      meta: { fontSize: 11, color: theme.muted, marginBottom: 6, fontWeight: 650 },
      inputWrap: { borderTop: `1px solid ${theme.border}`, padding: 12, display: "flex", gap: 10, boxSizing: "border-box" },
      input: {
        flex: 1,
        padding: "10px 12px",
        borderRadius: 14,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        color: theme.text,
        outline: "none",
      },
      btn: {
        width: 120,
        borderRadius: 14,
        border: `1px solid ${theme.border}`,
        background: `${theme.primary}1A`,
        color: theme.primary,
        fontWeight: 900,
        cursor: busy || !loggedIn ? "not-allowed" : "pointer",
        opacity: busy || !loggedIn ? 0.6 : 1,
      },
      empty: { color: theme.muted, fontWeight: 650 },
    };
  }, [theme, userBg, busy, loggedIn]);

  const onSend = async () => {
    const text = msg.trim();
    if (!text) return;

    if (!loggedIn) {
      onRequireLogin?.();
      return;
    }

    setMsg("");
    setBusy(true);

    let ensuredChatId = chatId;

    try {
      // ✅ chatId 없으면 자동 생성
      ensuredChatId = await ensureChatAndGetId?.();
      if (!ensuredChatId) throw new Error("채팅방 확보 실패");

      const ts = new Date().toISOString();

      // ✅ 즉시 화면 반영(요구사항 1)
      setLogs((prev) => [...(prev || []), { ts, role: "user", content: text }]);
      const aTs = new Date().toISOString();
      setLogs((prev) => [...(prev || []), { ts: aTs, role: "assistant", content: "" }]);

      await chatStream({
        user_id: userId,
        chat_id: ensuredChatId,
        message: text,
        top_k: 5,
        onDelta: (delta) => {
          setLogs((prev) => {
            const copy = [...(prev || [])];
            for (let i = copy.length - 1; i >= 0; i--) {
              if (copy[i].role === "assistant") {
                copy[i] = { ...copy[i], content: (copy[i].content || "") + delta };
                break;
              }
            }
            return copy;
          });
        },
      });
    } catch (e) {
      setLogs((prev) => [...(prev || []), { ts: new Date().toISOString(), role: "assistant", content: `⛔ ${e.message}` }]);
    } finally {
      // ✅ 첫 전송이 끝났으니, 이후부터는 해당 채팅방의 loadConversation 허용
      if (ensuredChatId) markChatReadyForLoad?.(ensuredChatId);
      setBusy(false);
    }
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.list}>
        {!chatId ? (
          <div style={styles.empty}>채팅방이 아직 없어요. 메시지를 보내면 자동으로 생성됩니다 🙂</div>
        ) : logs.length === 0 ? (
          <div style={styles.empty}>대화가 비어있어. 메시지를 보내면 시작돼!</div>
        ) : (
          logs.map((l, idx) => (
            <div key={idx} style={styles.row(l.role)}>
              {/* <div style={styles.bubble(l.role)}>
                <div style={styles.meta}>{l.role} · {(l.ts || "").slice(0, 19).replace("T", " ")}</div>
                {l.content}
              </div> */}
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
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div style={styles.inputWrap}>
        <input
          style={styles.input}
          value={msg}
          disabled={!loggedIn || busy}
          placeholder={loggedIn ? "메시지를 입력하세요..." : "로그인이 필요합니다."}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) onSend();
          }}
        />
        <button style={styles.btn} disabled={!loggedIn || busy} onClick={onSend}>
          {busy ? "전송중..." : "전송"}
        </button>
      </div>
    </div>
  );
}
