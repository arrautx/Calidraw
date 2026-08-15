"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, AlertCircle } from "lucide-react";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardNavbar } from "@/components/dashboard/DashboardNavbar";
import { RoomCard } from "@/components/dashboard/RoomCard";
import { AddCanvasDialog } from "@/components/dashboard/AddCanvasDialog";
import { JoinCanvasDialog } from "@/components/dashboard/JoinCanvasDialog";
import { DeleteCanvasDialog } from "@/components/dashboard/DeleteCanvasDialog";
import { Button } from "@/components/ui/button";
import { fetchRooms, fetchUserInfo } from "@/lib/api";
import type { Room, User } from "@/lib/types";

type Status = "loading" | "ready" | "error";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);

  const loadRooms = useCallback(async () => {
    try {
      const { rooms } = await fetchRooms();
      setRooms(rooms);
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to load canvases");
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { user } = await fetchUserInfo();
        setUser(user);
      } catch {
        router.push("/signin");
        return;
      }
      await loadRooms();
    })();
  }, [router, loadRooms]);

  function handleOpenRoom(roomId: string) {
    router.push(`/room/${roomId}`);
  }

  function handleRoomCreated(room: Room) {
    setRooms((prev) => [room, ...prev]);
  }

  function handleRoomJoined(room: Room) {
    setRooms((prev) => {
      return prev.some((r) => r.id === room.id) ? prev : [room, ...prev];
    });
    router.push(`/room/${room.id}`);
  }

  function handleRoomDeleted(roomId: string) {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
  }

  return (
    <div className="relative min-h-screen bg-background p-4">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_120%_80%_at_50%_-10%,hsl(77_100%_50%/0.04),transparent_70%),radial-gradient(circle_at_100%_120%,rgba(0,0,0,0.45),transparent_55%)]"
      />
      <div className="grid h-[calc(100vh-2rem)] gap-4 lg:grid-cols-[16rem_1fr]">
        <Sidebar user={user} rooms={rooms} />

        <div className="flex min-h-0 flex-col gap-4">
          <DashboardNavbar
            onAddCanvas={() => setAddOpen(true)}
            onJoinCanvas={() => setJoinOpen(true)}
          />

          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto rounded-xl border border-border/60 bg-card">
            <div className="px-4 py-6 sm:px-6 sm:py-8">
              <div className="max-w-4xl">
                <div className="mb-8 flex items-center justify-between">
                  <div>
                    <h1 className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      Your canvases
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {status === "ready" && rooms.length > 0
                        ? `${rooms.length} ${rooms.length === 1 ? "canvas" : "canvases"}`
                        : "Create or join a canvas to start drawing."}
                    </p>
                  </div>
                </div>
                {status === "loading" && (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border/60 bg-card py-24">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                      Loading your canvases...
                    </p>
                  </div>
                )}
                {status === "error" && (
                  <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 py-24 text-center">
                    <AlertCircle className="h-8 w-8 text-destructive" />
                    <div>
                      <p className="font-medium text-foreground">
                        Failed to load canvases
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={loadRooms}>
                      Try again
                    </Button>
                  </div>
                )}
                {status === "ready" && rooms.length === 0 && (
                  <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-5 rounded-lg border border-dashed border-border/60 bg-card py-24 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10">
                      <Plus className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-foreground">
                        No canvases yet
                      </p>
                      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                        Create your first canvas or join one with a code to
                        start collaborating with your team.
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <Button size="sm" onClick={() => setAddOpen(true)}>
                        <Plus className="h-4 w-4" />
                        New Canvas
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setJoinOpen(true)}
                      >
                        Join with code
                      </Button>
                    </div>
                  </div>
                )}
                {status === "ready" && rooms.length > 0 && (
                  <div className="grid max-w-3xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {rooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        currentUserId={user?.id}
                        onOpen={handleOpenRoom}
                        onDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      <AddCanvasDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreated={handleRoomCreated}
      />
      <JoinCanvasDialog
        open={joinOpen}
        onOpenChange={setJoinOpen}
        onJoined={handleRoomJoined}
      />

      <DeleteCanvasDialog
        open={deleteTarget !== null}
        roomId={deleteTarget?.id ?? ""}
        roomTitle={deleteTarget?.title ?? ""}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDeleted={handleRoomDeleted}
      />
    </div>
  );
}
