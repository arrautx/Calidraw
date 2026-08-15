import { PlusCircle, Link2, Users2, type LucideIcon } from "lucide-react";

const steps: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: PlusCircle,
    title: "Create",
    description:
      "Spin up a fresh canvas in one click. No account needed to start drawing immediately.",
  },
  {
    icon: Link2,
    title: "Invite",
    description:
      "Share a single link with your team. They join instantly — no installs, no friction.",
  },
  {
    icon: Users2,
    title: "Collaborate",
    description:
      "Draw, chat, and brainstorm together in real time. Watch ideas come alive as a team.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-14 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            How it works
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            From idea to canvas in under a minute.
          </p>
        </div>

        <div className="grid divide-y divide-dashed divide-border overflow-hidden rounded-xl border border-dashed border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.title} className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground">
                  <Icon className="h-4 w-4" />
                </div>

                <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}