import { useMemo, useState } from "react";
import UploadPanel from "./components/UploadPanel";
import MemoList from "./components/MemoList";
import ChatPanel from "./components/ChatPanel";

export default function App() {
  const [userId] = useState("demo");      // TODO: 로그인 붙이면 토큰 기반으로
  const [chatId] = useState("room1");     // TODO: 채팅방 선택 UI로 확장

  const layout = useMemo(() => ({
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
    padding: 12
  }), []);

  return (
    <div style={layout}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <UploadPanel userId={userId} onRegistered={() => {}} />
        <MemoList userId={userId} />
      </div>
      <ChatPanel userId={userId} chatId={chatId} />
    </div>
  );
}