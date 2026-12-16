import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { CTASection } from '@/components/CTASection';
import { SOLUTIONS } from '@/lib/content';
import { HUES, glowStyle } from '@/lib/hues';

const FLOW = [
  { key: 'problem', label: 'PROBLEM', dot: 'bg-rose-500', ring: 'ring-rose-100', text: 'text-rose-600' },
  { key: 'approach', label: 'APPROACH', dot: 'bg-accent', ring: 'ring-blue-100', text: 'text-accent' },
  { key: 'outcome', label: 'OUTCOME', dot: 'bg-emerald-500', ring: 'ring-emerald-100', text: 'text-emerald-600' },
] as const;

export function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Solutions"
        title={
          <>
            Business problems, <span className="text-gradient">engineered solutions.</span>
          </>
        }
        description="We start from the problem, not the technology. These are examples of the systems we build, each grounded in a real business context and a measurable outcome."
        meta={[
          { label: 'FORMAT', value: 'Problem → Approach → Outcome' },
          { label: 'SCOPE', value: 'Pilot to production' },
          { label: 'BLUEPRINTS', value: String(SOLUTIONS.length) },
        ]}
      />

      <section className="relative">
        <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b opacity-70" />
        <div className="container-edge relative py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {SOLUTIONS.map((sol, i) => {
              const Icon = sol.icon;
              const h = HUES[sol.hue];
              // An odd card out at the end spans the full row, with its flow laid out horizontally.
              const wide = i === SOLUTIONS.length - 1 && SOLUTIONS.length % 2 === 1;
              return (
                <Reveal key={sol.id} delay={((i % 2) + 1) as 1 | 2} className={wide ? 'md:col-span-2' : ''}>
                  <article
                    style={glowStyle(sol.hue)}
                    className="spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper-card p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(23,23,23,0.22)] lg:p-10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span className={`icon-tile ${h.tile} ${h.tileHover} group-hover:rotate-[-6deg] group-hover:scale-110`}>
                          <Icon className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                        <span className={`text-2xs font-semibold uppercase tracking-[0.16em] ${h.text}`}>
                          {sol.domain}
                        </span>
                      </div>
                      <span className="num-tag">{String(i + 1).padStart(2, '0')}</span>
                    </div>

                    <h3 className="mt-7 h-section text-xl lg:text-2xl">{sol.title}</h3>

                    <ol className={`relative mt-8 space-y-6 ${wide ? 'md:grid md:grid-cols-3 md:gap-10 md:space-y-0' : ''}`}>
                      {/* Flow connector: vertical, or horizontal on the wide card */}
                      <span
                        className={`absolute bottom-2 left-[5px] top-2 w-px bg-gradient-to-b from-rose-200 via-blue-200 to-emerald-200 ${wide ? 'md:hidden' : ''}`}
                      />
                      {wide && (
                        <span className="absolute left-[5px] right-0 top-[5px] hidden h-px bg-gradient-to-r from-rose-200 via-blue-200 to-emerald-200 md:block" />
                      )}
                      {FLOW.map((f) => (
                        <li key={f.key} className={`relative pl-7 ${wide ? 'md:pl-0 md:pt-7' : ''}`}>
                          <span
                            className={`absolute left-0 top-1 h-[11px] w-[11px] rounded-full ${f.dot} ring-4 ${f.ring} transition-transform duration-500 group-hover:scale-110 ${wide ? 'md:top-0' : ''}`}
                          />
                          <p className={`font-mono text-2xs font-medium tracking-wider ${f.text}`}>{f.label}</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{sol[f.key]}</p>
                        </li>
                      ))}
                    </ol>

                    <span
                      className={`absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r ${h.bar} transition-transform duration-700 ease-out group-hover:scale-x-100`}
                    />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection
        eyebrow="Don't see your use case?"
        title={
          <>
            These are starting points, <span className="text-gradient-light">not a catalog.</span>
          </>
        }
        description="Most of the work we do doesn't fit neatly into a list. If you have a problem that mixes software, data, and AI, that's exactly where we tend to be useful."
        cta={{ label: 'Tell us about it', path: '/start-project' }}
        secondary={{ label: 'Explore services', path: '/services' }}
      />
    </>
  );
}
