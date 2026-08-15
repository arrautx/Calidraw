import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HeroCanvasPreview } from "@/components/landing/HeroCanvasPreview";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-10 sm:pt-32 sm:pb-14">
      <div className="grid-bg grid-fade pointer-events-none absolute inset-0" />
      <div className="container relative mx-auto flex flex-col items-center text-center">
        <h1 className="animate-fade-up animate-delay-100 opacity-0 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
          Sketch it. Share it.
          <br />
          Ship it.
        </h1>
        <p className="animate-fade-up animate-delay-200 opacity-0 mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
          Real-time canvas, zero setup, no friction.
        </p>
        <div className="animate-fade-up animate-delay-300 opacity-0 mt-6 flex items-center gap-3">
          <Button
            size="default"
            asChild
            className="h-9 rounded-full px-6 group"
          >
            <Link href="/Canvas">
              Create a canvas
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button
            size="default"
            variant="outline"
            asChild
            className="h-9 rounded-full px-6 group"
          >
            <Link href="#hero-canvas">
              <Play className="text-primary" />
              Play with the demo
            </Link>
          </Button>
        </div>
        <div
          id="hero-canvas"
          className="mt-14 w-full max-w-6xl scroll-mt-20 sm:mt-16"
        >
          <div className="mt-4 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-lg shadow-black/20">
            <HeroCanvasPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
