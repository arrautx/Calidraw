"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";

import { fetchUserInfo, fetchRooms, fetchChatMessages } from "@/lib/api";
import type { ChatMessage, Room, User } from "@/lib/types";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ChatPanel } from "@/components/room/ChatPanel";
import { RoomTopbar } from "@/components/room/RoomTopbar";

const TldrawCanvas = dynamic(
  () => import("@/components/room/TldrawCanvas").then((m) => m.TldrawCanvas),
  { ssr: false }
);

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  const roomId = params.roomId;
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  const handleChatMessage = useCallback((chat: ChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === chat.id)) return prev;
      return [...prev, chat];
    });
  }, []);

  const { status, roomUsers, sendChatMessage, reconnect } = useWebSocket({
    roomId,
    onChatMessage: handleChatMessage,
  });

  useEffect(() => {
    (async () => {
      try {
        const { user } = await fetchUserInfo();
        setUser(user);
      } catch {
        router.push("/signin");
        return;
      }

      try {
        const { rooms } = await fetchRooms();
        const currentRoom = rooms.find((r) => r.id === roomId) ?? null;
        if (!currentRoom) {
          router.push("/home");
          return;
        }
        setRoom(currentRoom);
      } catch {
        router.push("/home");
      }
    })();
  }, [roomId, router]);

  useEffect(() => {
    if (!room) return;
    (async () => {
      try {
        setChatLoading(true);
        const { messages } = await fetchChatMessages(roomId);
        setMessages(messages);
      } catch {
        // messages will start empty if fetch fails
      } finally {
        setChatLoading(false);
      }
    })();
  }, [roomId, room]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      {/* ── Canvas layer (z-0) ────────────────────────────── */}
      <div className="absolute inset-0 z-0">
        {user && (
          <TldrawCanvas
            roomId={roomId}
            userName={user.name}
            className="absolute inset-0"
          />
        )}
      </div>

      {/* ── Topbar / floating controls layer (z-50) ──────── */}
      <RoomTopbar
        roomTitle={room?.title ?? null}
        joinCode={room?.joinCode ?? null}
        wsStatus={status}
        userCount={roomUsers.length}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((v) => !v)}
        onReconnect={reconnect}
      />

      {/* ── Chat panel — fixed floating layer (z-[400]) ──── */}
      <ChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        messages={messages}
        onSend={sendChatMessage}
        loading={chatLoading}
      />
    </div>
  );
}