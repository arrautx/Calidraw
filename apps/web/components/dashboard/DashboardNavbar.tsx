"use client";

import { ChevronRight, LogOut, Plus, DoorOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signout } from "@/lib/api";
import { useRouter } from "next/navigation";

interface DashboardNavbarProps {
  onAddCanvas: () => void;
  onJoinCanvas: () => void;
}

export function DashboardNavbar({ onAddCanvas, onJoinCanvas }: DashboardNavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    try {
      await signout();
    } catch {
      // ignore signout errors
    }
    router.push("/signin");
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between rounded-xl border border-border/60 bg-card px-4 sm:px-6">
      <nav className="flex items-center gap-1.5 text-sm">
        <span className="font-semibold text-foreground">Calidraw</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground/70" />
        <span className="text-muted-foreground">Home</span>
      </nav>

      <div className="flex items-center gap-2 sm:gap-3">
        <Button variant="outline" size="sm" onClick={onJoinCanvas}>
          <DoorOpen className="h-4 w-4" />
          <span className="hidden sm:inline">Join Canvas</span>
        </Button>
        <Button size="sm" onClick={onAddCanvas}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Canvas</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={handleLogout}
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}