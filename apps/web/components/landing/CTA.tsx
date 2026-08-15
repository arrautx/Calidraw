import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="relative py-16 sm:py-20">
      <div className="container mx-auto">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-lg border border-border bg-card px-6 py-16 text-center sm:py-20">
          <div className="relative flex flex-col items-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Ready to make a mess?
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Grab your team and start drawing — your first canvas is one click
              away.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <Button size="default" asChild className="h-9 rounded-full px-6 group">
                <Link href="/canvas">
                  Create a canvas
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}