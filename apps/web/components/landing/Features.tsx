import { Users, MousePointer2, DoorOpen, MessageSquare } from "lucide-react";

import { FeatureCard } from "@/components/landing/FeatureCard";

import realtimeVisual from "@/assest/Real-time.png";
import cursorsVisual from "@/assest/4-coursor.png";
import roomsVisual from "@/assest/Rooms.png";
import chatVisual from "@/assest/chat.png";

/* ── Section ──────────────────────────────────────────────────────────── */

const features = [
  {
    icon: Users,
    title: "Real-time collaboration",
    description:
      "See changes appear instantly as your team draws. No refresh, no sync delays — everyone stays on the same page.",
    visual: realtimeVisual,
    visualAlt: "Two collaborators editing the same canvas with live cursors",
    linkLabel: "See it live",
    href: "#",
  },
  {
    icon: MousePointer2,
    title: "Live cursors",
    description:
      "Know exactly where everyone is. Live cursors show who's drawing what, in real time, with name labels.",
    visual: cursorsVisual,
    visualAlt: "Multiple labeled cursors moving across a shared canvas",
    linkLabel: "Watch cursors move",
    href: "#",
  },
  {
    icon: DoorOpen,
    title: "Rooms",
    description:
      "Spin up dedicated rooms for every project. Share a link and invite people in with a single click.",
    visual: roomsVisual,
    visualAlt: "A room card showing online collaborators and a join code",
    linkLabel: "Create a room",
    href: "#",
  },
  {
    icon: MessageSquare,
    title: "Chat",
    description:
      "Talk it out without leaving the canvas. Built-in chat keeps the conversation next to the work.",
    visual: chatVisual,
    visualAlt: "A chat panel with messages next to the canvas",
    linkLabel: "Open the chat",
    href: "#",
  },
];

export function Features() {
  return (
    <section id="features" className="relative pt-24 pb-14 sm:pt-28 sm:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-xl">
            Features
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Everything you need to think out loud.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              visual={feature.visual}
              visualAlt={feature.visualAlt}
              linkLabel={feature.linkLabel}
              href={feature.href}
            />
          ))}
        </div>
      </div>
    </section>
  );
}