"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Home } from "lucide-react";

import { fetchUserInfo } from "@/lib/api";
import { Button } from "@/components/ui/button";

const TldrawCanvas = dynamic(
  () => import("@/components/room/TldrawCanvas").then((m) => m.TldrawCanvas),
  { ssr: false }
);

export default function SimpleCanvasPage() {
  const params = useParams<{ roomId: string }>();
  const roomId = params.roomId;
  const [userName, setUserName] = useState("Guest");

  useEffect(() => {
    fetchUserInfo()
      .then(({ user }) => setUserName(user.name))
      .catch(() => {
        // No sign-in needed — fall back to a generic name.
      });
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      {/* ── Canvas layer (z-0) ────────────────────────────── */}
      <div className="absolute inset-0 z-0">
        <TldrawCanvas
          roomId={roomId}
          userName={userName}
          className="absolute inset-0"
        />
      </div>

      {/* ── Minimal floating home control (z-50) ──────────── */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center p-3">
        <div className="pointer-events-auto">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="h-9 w-9 rounded-lg border border-border bg-card"
          >
            <Link href="/">
              <Home className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}