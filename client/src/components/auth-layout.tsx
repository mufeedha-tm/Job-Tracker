import type { ReactNode } from "react";
import { BriefcaseIcon, ShieldIcon, SparkIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";

type HighlightItem = {
  title: string;
  description: string;
  icon: ReactNode;
};

const defaultHighlights: HighlightItem[] = [
  {
    title: "AI parsing built in",
    description: "Convert long JDs into skills, role context, and resume bullets in one click.",
    icon: <SparkIcon className="h-4 w-4" />
  },
  {
    title: "Pipeline clarity",
    description: "Track every company from Applied to Offer with clear follow-up momentum.",
    icon: <BriefcaseIcon className="h-4 w-4" />
  },
  {
    title: "Secure auth flow",
    description: "Input validation and guarded routes keep your workspace protected.",
    icon: <ShieldIcon className="h-4 w-4" />
  }
];

export function AuthLayout({
  formTitle,
  heading,
  subheading,
  children,
  highlights = defaultHighlights
}: {
  formTitle: string;
  heading: string;
  subheading: string;
  children: ReactNode;
  highlights?: HighlightItem[];
}) {
  return (
    <main className="auth-page-bg min-h-screen px-4 py-6 text-paper">
      <div className="auth-orb auth-orb-left" />
      <div className="auth-orb auth-orb-right" />

      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-paper/75">
            <SparkIcon className="h-3.5 w-3.5 text-melon" />
            RoleFlow AI
          </div>
          <ThemeToggle />
        </header>

        <div className="grid min-h-[calc(100vh-5.8rem)] items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="glass-panel animate-reveal relative overflow-hidden rounded-[34px] p-8 lg:p-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-aqua/35 bg-aqua/12 px-3 py-1 text-xs text-aqua">
              <BriefcaseIcon className="h-3.5 w-3.5" />
              Job Search Command Center
            </p>
            <h1 className="mt-6 max-w-xl font-serif text-5xl leading-tight text-paper md:text-6xl">{heading}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-paper/70">{subheading}</p>

            <div className="stagger-reveal mt-8 grid gap-3">
              {highlights.map((item) => (
                <article className="auth-highlight-card" key={item.title}>
                  <span className="auth-highlight-icon">{item.icon}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-paper">{item.title}</h3>
                    <p className="mt-1 text-sm text-paper/60">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="glass-panel animate-reveal rounded-[34px] p-8 lg:p-10" style={{ animationDelay: "120ms" }}>
            <p className="text-xs uppercase tracking-[0.32em] text-paper/45">Account Access</p>
            <h2 className="mt-3 text-3xl font-semibold text-paper">{formTitle}</h2>
            <div className="mt-6">{children}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
