import { type ReactNode } from 'react';
import { Reveal } from '@/components/Reveal';
import { Aurora } from '@/components/Aurora';

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  meta?: { label: string; value: string }[];
  children?: ReactNode;
};

export function PageHero({ eyebrow, title, description, meta, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <Aurora />
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-60" />
      {/* Decorative rotating ring, top-right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 hidden h-[34rem] w-[34rem] lg:block"
      >
        <div className="h-full w-full animate-[orbit_80s_linear_infinite] rounded-full border border-dashed border-line-strong/80" />
        <div className="absolute inset-16 animate-[orbit-rev_60s_linear_infinite] rounded-full border border-line">
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-violet shadow-[0_0_0_4px_rgba(124,58,237,0.12)]" />
        </div>
        <div className="absolute inset-32 animate-[orbit_40s_linear_infinite] rounded-full border border-line">
          <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-accent-cyan" />
        </div>
      </div>

      <div className="container-edge relative py-20 lg:py-28">
        <Reveal>
          <span className="pill">
            <span className="live-dot" />
            {eyebrow}
          </span>
        </Reveal>
        <Reveal delay={1}>
          <h1 className="mt-7 h-display max-w-4xl text-4xl leading-[1.06] sm:text-5xl lg:text-[3.75rem] text-balance">
            {title}
          </h1>
        </Reveal>
        <Reveal delay={2}>
          <p className="mt-7 max-w-2xl lead text-pretty">{description}</p>
        </Reveal>
        {meta && (
          <Reveal delay={3}>
            <div className="mt-14 inline-flex flex-wrap items-stretch gap-px overflow-hidden rounded-2xl border border-line bg-line">
              {meta.map((m) => (
                <div key={m.label} className="bg-paper-card/80 px-6 py-4 backdrop-blur">
                  <p className="font-mono text-2xs tracking-wider text-ink-faint">{m.label}</p>
                  <p className="mt-1 text-sm font-medium text-ink">{m.value}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
