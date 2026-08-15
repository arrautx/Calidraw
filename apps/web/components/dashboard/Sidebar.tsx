"use client";

import { LogOut, MessageSquare, Users } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { signout } from "@/lib/api";
import type { Room, User } from "@/lib/types";

interface SidebarProps {
  user: User | null;
  rooms: Room[];
}

export function Sidebar({ user, rooms }: SidebarProps) {
  const router = useRouter();

  async function handleLogout() {
    try {
      await signout();
    } catch {
      // ignore signout errors
    }
    router.push("/signin");
  }

  const latestChats = rooms
    .flatMap((r) => {
      const chats = r.chats ?? [];
      if (chats.length === 0) return [];
      const chat = chats[0];
      if (!chat || !chat.user) return [];
      return [{ room: r, chat }];
    })
    .sort((a, b) => new Date(b.chat.createdAt).getTime() - new Date(a.chat.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="hidden min-h-0 flex-col gap-3 lg:flex">
      {/* Profile card */}
      <aside className="flex shrink-0 flex-col overflow-hidden rounded-xl border border-border/60 bg-card">
        <div className="flex h-16 items-center gap-2 border-b border-border/60 px-5">
          <Logo />
          <span className="text-lg font-semibold tracking-tight">Calidraw</span>
        </div>

        <div className="flex flex-col gap-1 px-3 py-4">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
              {user?.name?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-sm font-medium text-foreground">
                {user?.name ?? "Loading..."}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user?.username ?? ""}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Activity / canvases card */}
      <aside className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/60 bg-card">
        <div className="px-3 pt-4">
          <div className="flex items-center gap-2 rounded-lg bg-secondary/40 px-3 py-2.5 transition-colors hover:bg-secondary/80">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Canvases</span>
            <span className="ml-auto text-sm font-semibold text-foreground">
              {rooms.length}
            </span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-3 py-4">
          <div className="mb-2 flex items-center gap-2 px-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground/70">
              Activity
            </span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {latestChats.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border/60 px-3 py-8 text-center">
                <MessageSquare className="h-5 w-5 text-muted-foreground/50" />
                <p className="text-xs text-muted-foreground/70">
                  No recent activity yet. Start collaborating to see messages here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                {latestChats.map(({ room, chat }) => (
                  <div
                    key={chat.id}
                    className="rounded-lg px-2.5 py-2 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span className="truncate text-xs font-medium text-foreground">
                        {room.title}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      <span className="text-primary/80">{chat.user.username}: </span>
                      {chat.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border/60 p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
    </div>
  );
}