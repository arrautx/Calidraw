"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Home } from "lucide-react";

import { Button } from "@/components/ui/button";

const TldrawCanvas = dynamic(
  () => import("@/components/room/TldrawCanvas").then((m) => m.TldrawCanvas),
  { ssr: false },
);

const PUBLIC_CANVAS_ROOM = "public-canvas";
const GUEST_ID_STORAGE_KEY = "creo-guest-id";

function getGuestName() {
  const existingId = window.localStorage.getItem(GUEST_ID_STORAGE_KEY);
  const guestId =
    existingId ??
    (typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2));

  if (!existingId) {
    window.localStorage.setItem(GUEST_ID_STORAGE_KEY, guestId);
  }

  return `Guest ${guestId.slice(-4)}`;
}

export default function CanvasPage() {
  const [userName, setUserName] = useState("Guest");

  useEffect(() => {
    setUserName(getGuestName());
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <TldrawCanvas
          roomId={PUBLIC_CANVAS_ROOM}
          userName={userName}
          className="absolute inset-0"
        />
      </div>

      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center p-3">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="pointer-events-auto h-9 w-9 rounded-lg border border-border bg-card"
        >
          <Link href="/">
            <Home className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
