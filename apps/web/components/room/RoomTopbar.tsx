"use client";

import Link from "next/link";
import { Home, MessageSquare, Users, Loader2, Copy, Check, WifiOff, RefreshCw } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { WSStatus } from "@/hooks/useWebSocket";

interface RoomTopbarProps {
  roomTitle: string | null;
  joinCode: string | null;
  wsStatus: WSStatus;
  userCount: number;
  chatOpen: boolean;
  onToggleChat: () => void;
  onReconnect?: () => void;
}

export function RoomTopbar({
  roomTitle,
  joinCode,
  wsStatus,
  userCount,
  chatOpen,
  onToggleChat,
  onReconnect,
}: RoomTopbarProps) {
  const [copied, setCopied] = useState(false);

  function copyJoinCode() {
    if (!joinCode) return;
    navigator.clipboard.writeText(joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const wsLabel: Record<WSStatus, string> = {
    idle: "Idle",
    connecting: "Authenticating...",
    connected: "Joining room...",
    joining: "Joining room...",
    in_room: "Connected",
    error: "Connection error",
    closed: "Disconnected",
    reconnecting: "Reconnecting...",
  };

  const wsConnected = wsStatus === "in_room";
  const wsReconnecting = wsStatus === "reconnecting";

  return (
    <>
      {/* Top bar — z-[500] sits above canvas (z-0) and below chat (z-[600]) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[500] flex items-center justify-between p-3">
        {/* Left: Home + Title */}
        <div className="pointer-events-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="h-9 w-9 rounded-lg border border-border bg-card"
          >
            <Link href="/home">
              <Home className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-foreground">
              {roomTitle ?? "Loading..."}
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  wsConnected
                    ? "bg-primary"
                    : wsReconnecting
                      ? "animate-pulse bg-yellow-500"
                      : "bg-muted-foreground/50"
                )}
              />
              {wsLabel[wsStatus]}
            </span>
          </div>
        </div>

        {/* Right: Users + Chat toggle */}
        <div
          className="pointer-events-auto flex items-center gap-2"
          style={{ marginRight: chatOpen ? "calc(min(100vw, 24rem) + 0.5rem)" : "0" }}
        >
          <div className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-foreground">
              {userCount}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleChat}
            className={cn(
              "h-9 w-9 rounded-lg border border-border bg-card",
              chatOpen && "border-primary/40 text-primary"
            )}
          >
            <MessageSquare className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Bottom-right: Join code */}
      {joinCode && wsConnected && (
        <div
          className="pointer-events-auto fixed bottom-3 z-[500]"
          style={{ right: chatOpen ? "calc(min(100vw, 24rem) + 0.5rem)" : "0.75rem" }}
        >
          <button
            onClick={copyJoinCode}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 transition-colors hover:bg-secondary"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="font-mono text-xs font-medium tracking-wider text-foreground">
              {joinCode}
            </span>
          </button>
        </div>
      )}

      {/* Loading overlay while connecting */}
      {wsStatus === "connecting" || wsStatus === "connected" ? (
        <div className="fixed inset-0 z-[550] flex items-center justify-center bg-background/90">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              {wsStatus === "connecting"
                ? "Authenticating..."
                : "Joining room..."}
            </p>
          </div>
        </div>
      ) : null}

      {/* Reconnecting indicator */}
      {wsReconnecting && (
        <div className="pointer-events-none fixed bottom-3 left-1/2 z-[550] -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-yellow-500" />
            <span className="text-xs font-medium text-yellow-500">
              Reconnecting...
            </span>
          </div>
        </div>
      )}

      {/* Disconnected / error banner with retry */}
      {(wsStatus === "closed" || wsStatus === "error") && onReconnect && (
        <div className="pointer-events-none fixed bottom-3 left-1/2 z-[550] -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2">
            <WifiOff className="h-3.5 w-3.5 text-destructive" />
            <span className="text-xs font-medium text-destructive">
              {wsStatus === "closed" ? "Disconnected" : "Connection error"}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-xs text-destructive hover:bg-destructive/10"
              onClick={onReconnect}
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </Button>
          </div>
        </div>
      )}
    </>
  );
}