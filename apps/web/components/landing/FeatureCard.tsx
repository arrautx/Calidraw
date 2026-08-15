import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface FeatureCardProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  linkLabel?: string;
  href?: string;
  visual?: string | StaticImageData;
  visualAlt?: string;
  children?: React.ReactNode;
  className?: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  linkLabel,
  href = "#",
  visual,
  visualAlt,
  children,
  className,
}: FeatureCardProps) {
  return (
    <Card
      className={cn(
        "group relative flex min-h-[270px] flex-col overflow-hidden border-border/60 bg-card transition-colors duration-300 hover:border-primary/40",
        className,
      )}
    >
      <div className="card-visual relative aspect-[1.9/1] shrink-0 overflow-hidden border-b border-border/50 bg-background">
        {visual ? (
          <Image
            src={visual}
            alt={visualAlt ?? title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="visual-placeholder absolute inset-0">{children}</div>
        )}

        {Icon && (
          <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md border border-border/70 bg-card/80 text-muted-foreground backdrop-blur-sm">
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>

        <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
          {description}
        </p>

        {linkLabel && (
          <Link
            href={href}
            className="group/link mt-auto inline-flex w-max items-center gap-1 pt-4 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            {linkLabel}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
          </Link>
        )}
      </div>
    </Card>
  );
}