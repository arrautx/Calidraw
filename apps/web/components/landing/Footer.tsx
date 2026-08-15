import { Logo } from "@/components/Logo";

const footerSections = [
  {
    title: "Product",
    links: ["Features", "How it works", "Pricing", "Changelog"],
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Contact"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Security", "Cookies"],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/60 py-6">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Main footer */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto]">
          {/* Brand */}
          <div>
            <a href="#" className="flex items-center gap-2">
              <Logo />

              <span className="text-lg font-semibold tracking-tight text-foreground">
                Calidraw
              </span>
            </a>

            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              The collaborative whiteboard that doesn&apos;t feel like work.
            </p>
          </div>

          {/* Footer links */}
          <div className="grid grid-cols-3 gap-20">
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 className="mb-2 text-sm font-semibold text-foreground">
                  {section.title}
                </h3>

                <ul className="space-y-1.5">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border/60 pt-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Calidraw. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}