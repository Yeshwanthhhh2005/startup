import { type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Aurora } from '@/components/Aurora';
import { navigate } from '@/lib/router';

type CTASectionProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  cta?: { label: string; path: string };
  secondary?: { label: string; path: string };
};

/** Dark, glowing call-to-action panel used to close out pages. */
export function CTASection({
  eyebrow = "Let's begin",
  title,
  description,
  cta = { label: 'Start a Project', path: '/start-project' },
  secondary,
}: CTASectionProps) {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-edge">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-20 text-center sm:px-16 lg:py-28">
            <Aurora variant="dark" />
            <div className="pointer-events-none absolute inset-0 grid-bg-dark mask-radial" />
            {/* Spinning conic halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.12]"
            >
              <div className="h-full w-full animate-[orbit_40s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent,#7c3aed,transparent_30%,#0891b2,transparent_60%,#1d4ed8,transparent)]" />
            </div>

            <div className="relative mx-auto max-w-3xl">
              <span className="pill-dark">
                <span className="live-dot bg-emerald-400" />
                {eyebrow}
              </span>
              <h2 className="mt-8 font-display text-4xl font-semibold leading-[1.05] tracking-editorial text-paper sm:text-5xl lg:text-6xl text-balance">
                {title}
              </h2>
              {description && (
                <p className="mx-auto mt-6 max-w-xl text-lg font-light leading-relaxed text-white/60 text-pretty">
                  {description}
                </p>
              )}
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button onClick={() => navigate(cta.path)} className="btn-light">
                  {cta.label}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                {secondary && (
                  <button
                    onClick={() => navigate(secondary.path)}
                    className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white/80 transition-all duration-300 hover:border-white/40 hover:text-white"
                  >
                    {secondary.label}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
