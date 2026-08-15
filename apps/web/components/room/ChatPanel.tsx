"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSend: (content: string) => void;
  loading?: boolean;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatPanel({
  open,
  onClose,
  messages,
  onSend,
  loading,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput("");
  }

  return (
    <>
      {/* ── Backdrop (mobile only) ──────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-[590] bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      {/* ── Chat panel — fixed floating layer (z-[600]) ─── */}
      <div
        className={cn(
          "fixed right-0 top-0 z-[600] flex h-full flex-col border-l border-border bg-card shadow-2xl transition-transform duration-300 ease-out",
          "w-full max-w-sm sm:w-96",
          open
            ? "translate-x-0"
            : "pointer-events-none translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-sm font-semibold text-foreground">Chat</span>
            <span className="text-xs text-muted-foreground">
              {messages.length > 0 && `· ${messages.length}`}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <span className="text-sm text-muted-foreground">Loading...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Send className="h-4 w-4 text-primary/60" />
              </div>
              <p className="text-sm text-muted-foreground/70">
                No messages yet.
                <br />
                Start the conversation!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {messages.map((msg, idx) => {
                const prev = idx > 0 ? messages[idx - 1] : null;
                const isSameUser = prev != null && prev.userId === msg.userId;
                return (
                  <div key={msg.id} className={isSameUser ? "mt-0.5" : "mt-3"}>
                    {!isSameUser && (
                      <div className="mb-0.5 flex items-baseline gap-2">
                        <span className="text-xs font-medium text-primary/90">
                          {msg.user.username}
                        </span>
                        <span className="text-[10px] text-muted-foreground/60">
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                    )}
                    <p className="text-sm leading-snug text-foreground/90">
                      {msg.message}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="flex shrink-0 items-center gap-2 border-t border-border p-3"
        >
          <Input
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-10 border-border bg-background"
          />
          <Button
            type="submit"
            size="icon"
            className="h-10 w-10 shrink-0"
            disabled={!input.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </>
  );
}