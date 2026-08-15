"use client";

import { ArrowUpRight, CalendarDays, Crown, Hash, Trash2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Room } from "@/lib/types";

interface RoomCardProps {
  room: Room;
  currentUserId?: string;
  onOpen: (roomId: string) => void;
  onDelete?: (room: Room) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RoomCard({
  room,
  currentUserId,
  onOpen,
  onDelete,
}: RoomCardProps) {
  const lastChat = room.chats[0];
  const isAdmin = currentUserId != null && currentUserId === room.adminId;

  return (
    <Card className="group relative flex flex-col overflow-hidden border-border/60 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
      {isAdmin && onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 z-10 h-8 w-8 rounded-md text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(room)}
          aria-label={`Delete ${room.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}

      <CardHeader>
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20 shadow-[inset_0_0_12px_hsl(77_100%_50%/0.12)]">
          <Hash className="h-5 w-5" />
        </div>
        <CardTitle className="text-base leading-snug">{room.title}</CardTitle>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Crown className="h-3.5 w-3.5 text-primary/70" />
          <span>{room.admin.username}</span>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {formatDate(room.createdAt)}
          </span>
        </div>
        {lastChat && (
          <p className="mt-3 truncate text-xs text-muted-foreground/80">
            <span className="text-primary/80">{lastChat.user.username}: </span>
            {lastChat.message}
          </p>
        )}
      </CardContent>

      <CardFooter>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-full gap-1.5 transition-colors duration-200 group-hover:border-primary/40 group-hover:bg-primary/10 group-hover:text-primary"
          onClick={() => onOpen(room.id)}
        >
          Open canvas
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}