"use client";

import { useState } from "react";
import { Loader2, DoorOpen } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinRoom } from "@/lib/api";
import type { Room } from "@/lib/types";

interface JoinCanvasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJoined: (room: Room) => void;
}

export function JoinCanvasDialog({
  open,
  onOpenChange,
  onJoined,
}: JoinCanvasDialogProps) {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalizedJoinCode = joinCode.replace(/\s/g, "").toUpperCase();
    if (!normalizedJoinCode) return;
    setError(null);
    setLoading(true);
    try {
      const { room } = await joinRoom(normalizedJoinCode);
      onJoined(room);
      onOpenChange(false);
      setJoinCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join canvas");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Join a canvas</DialogTitle>
          <DialogDescription>
            Enter the 6-character join code shared with you.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="join-code">Join code</Label>
            <Input
              id="join-code"
              placeholder="e.g. AB3X9K"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              autoFocus
              required
              minLength={6}
              maxLength={6}
              className="font-mono tracking-[0.25em] text-center uppercase"
            />
          </div>

          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || joinCode.trim().length < 6}>
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <DoorOpen className="h-4 w-4" />
                  Join Canvas
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
