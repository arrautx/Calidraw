"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { ChatMessage, User } from "@/lib/types";
import { fetchWsToken } from "@/lib/api";

export type WSStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "joining"
  | "in_room"
  | "error"
  | "closed"
  | "reconnecting";

export interface WSWindowMessage {
  type: "chat_message";
  roomId: string;
  chat: ChatMessage;
}

export interface WSUserJoined {
  type: "user_joined_room";
  userId: string;
  roomId: string;
}

export interface WSUserLeft {
  type: "user_left_room";
  userId: string;
  roomId: string;
}

export interface WSRoomUsers {
  type: "room_users";
  roomId: string;
  users: string[];
}

interface UseWebSocketOptions {
  roomId: string;
  onChatMessage?: (chat: ChatMessage) => void;
}

const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8081";

const MAX_RECONNECT_ATTEMPTS = 5;
const BASE_RECONNECT_DELAY = 1000;

export function useWebSocket({
  roomId,
  onChatMessage,
}: UseWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<WSStatus>("idle");
  const [roomUsers, setRoomUsers] = useState<string[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the latest onChatMessage in a ref so we don't reconnect on every render
  const chatCbRef = useRef(onChatMessage);
  chatCbRef.current = onChatMessage;

  // Keep latest roomId in a ref so the connect function can read it
  const roomIdRef = useRef(roomId);
  roomIdRef.current = roomId;

  const sendRaw = useCallback((data: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }, []);

  const sendChatMessage = useCallback(
    (content: string) => {
      sendRaw({ type: "chat_message", roomId, content });
    },
    [roomId, sendRaw]
  );

  const leaveRoom = useCallback(() => {
    sendRaw({ type: "leave_room", roomId });
  }, [roomId, sendRaw]);

  const connect = useCallback(async () => {
    const currentRoomId = roomIdRef.current;

    try {
      setStatus(
        reconnectAttemptsRef.current > 0 ? "reconnecting" : "connecting"
      );

      const { token } = await fetchWsToken();

      const ws = new WebSocket(`${WS_URL}?token=${token}`);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttemptsRef.current = 0;
        setStatus("connected");
      };

      ws.onmessage = (event) => {
        if (event.data === "pong") return;

        try {
          const msg = JSON.parse(event.data);
          switch (msg.type) {
            case "connection_ready":
              setUser({
                id: msg.user.id,
                username: msg.user.username,
                name: msg.user.name,
              });
              sendRaw({ type: "join_room", roomId: currentRoomId });
              setStatus("joining");
              break;

            case "room_joined":
              setStatus("in_room");
              break;

            case "room_left":
              break;

            case "room_users":
              setRoomUsers(msg.users);
              break;

            case "user_joined_room":
              setRoomUsers((prev) =>
                prev.includes(msg.userId) ? prev : [...prev, msg.userId]
              );
              break;

            case "user_left_room":
              setRoomUsers((prev) => prev.filter((id) => id !== msg.userId));
              break;

            case "chat_message":
              chatCbRef.current?.(msg.chat as ChatMessage);
              break;

            case "error_message":
              console.warn("[WS] Server error:", msg.content);
              break;
          }
        } catch {
          // ignore non-JSON messages
        }
      };

      ws.onerror = () => {
        setStatus("error");
      };

      ws.onclose = () => {
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          const delay =
            BASE_RECONNECT_DELAY *
            Math.pow(2, reconnectAttemptsRef.current);
          reconnectAttemptsRef.current += 1;
          setStatus("reconnecting");
          reconnectTimerRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else {
          setStatus("closed");
        }
      };
    } catch {
      setStatus("error");
    }
  }, [sendRaw]);

  const reconnect = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    connect();
  }, [connect]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      const ws = wsRef.current;
      if (ws) {
        ws.onclose = null;
        if (ws.readyState === WebSocket.OPEN) {
          leaveRoom();
          ws.close();
        }
        wsRef.current = null;
      }
      reconnectAttemptsRef.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  return { status, roomUsers, user, sendChatMessage, leaveRoom, reconnect };
}