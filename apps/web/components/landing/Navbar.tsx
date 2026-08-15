"use client";
import { useState } from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Product", href: "#features" },
  { label: "Blog", href: "#how-it-works" },
  { label: "Showcase", href: "#pricing" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="absolute top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm">
      <nav className="container mx-auto flex h-14 items-center justify-between">
        <div className="flex items-center gap-14">
          <a href="#" className="flex items-center gap-2">
            <Logo />
            <span className="text-lg font-semibold tracking-tight text-foreground">
              Calidraw
            </span>
          </a>

          <div className="hidden items-center gap-3 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-4"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <a
            href="/signin"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Sign In
          </a>
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-full px-4 text-sm"
            asChild
          >
            <a href="/Canvas">Canvas</a>
          </Button>
          <Button size="sm" className="h-8 rounded-full px-4 text-sm" asChild>
            <a href="/signup">Get Start</a>
          </Button>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 border-border bg-card">
            <div className="mt-6 flex flex-col gap-6">
              <div className="flex items-center gap-2">
                <Logo />
                <span className="text-sm font-semibold tracking-tight">
                  Calidraw
                </span>
              </div>
              <nav className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.label}>
                    <a
                      href={link.href}
                      className={cn(
                        "text-sm text-muted-foreground transition-colors hover:text-foreground",
                      )}
                    >
                      {link.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
              <div className="flex flex-col gap-2">
                <SheetClose asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full text-sm"
                    asChild
                  >
                    <a href="/Canvas">Canvas</a>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full text-sm"
                    asChild
                  >
                    <a href="/signin">Sign in</a>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button
                    size="sm"
                    className="h-8 rounded-full text-sm"
                    asChild
                  >
                    <a href="/signup">Get Start</a>
                  </Button>
                </SheetClose>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
