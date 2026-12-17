import { useEffect, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { CTASection } from '@/components/CTASection';
import { SERVICE_CATEGORIES } from '@/lib/content';
import { HUES, glowStyle } from '@/lib/hues';
import { navigate } from '@/lib/router';
import { useTabScroller } from '@/lib/useTabScroller';

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

const IDS = SERVICE_CATEGORIES.map((c) => c.id);

export function ServicesPage() {
  const active = useActiveSection(IDS);
  const tabRow = useTabScroller<HTMLDivElement>(active);

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Engineering across the full stack and the{' '}
            <span className="text-gradient">full AI lifecycle.</span>
          </>
        }
        description="Five connected disciplines that cover everything from custom software to production AI systems, intelligent automation, and AI-driven marketing. Engage one, or combine them into a single program."
        meta={[
          { label: 'DISCIPLINES', value: '05' },
          { label: 'ENGAGEMENT', value: 'Project · Retainer · Team' },
          { label: 'DELIVERY', value: 'Remote, worldwide' },
        ]}
      />

      {/* Sticky discipline switcher */}
      <div className="sticky top-16 z-30 border-b border-line bg-paper/80 backdrop-blur-xl lg:top-[72px]">
        <div className="container-edge">
          <div ref={tabRow} className="tab-scroller -mx-2 flex gap-1 overflow-x-auto py-3">
            {SERVICE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const h = HUES[cat.hue];
              const on = active === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate('/services#' + cat.id)}
                  aria-current={on ? 'true' : undefined}
                  data-active={on || undefined}
                  className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                    on ? 'bg-ink text-paper shadow-[0_8px_20px_-10px_rgba(23,23,23,0.5)]' : 'text-ink-muted hover:bg-ink/[0.04] hover:text-ink'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${on ? '' : h.text}`} strokeWidth={1.75} />
                  {cat.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section>
        <div className="container-edge py-20 lg:py-28">
          <div className="flex flex-col gap-24 lg:gap-36">
            {SERVICE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const h = HUES[cat.hue];
              return (
                <div key={cat.id} id={cat.id} className="scroll-mt-40">
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <div className="lg:sticky lg:top-44">
                        <Reveal>
                          <div className="relative">
                            <span
                              aria-hidden
                              className="pointer-events-none absolute -left-2 -top-14 font-display text-[9rem] font-semibold leading-none tracking-editorial text-ink/[0.04]"
                            >
                              {cat.index}
                            </span>
                            <span className={`icon-tile relative h-14 w-14 rounded-2xl ${h.tile}`}>
                              <Icon className="h-6 w-6" strokeWidth={1.6} />
                            </span>
                          </div>
                          <h2 className="mt-8 h-section text-3xl lg:text-4xl">{cat.title}</h2>
                          <p className={`mt-4 text-base font-medium ${h.text}`}>{cat.tagline}</p>
                        </Reveal>
                        <Reveal delay={1}>
                          <button
                            onClick={() => navigate('/start-project')}
                            className="touch-target group mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent"
                          >
                            Discuss this service
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </button>
                        </Reveal>
                      </div>
                    </div>

                    <div className="lg:col-span-7 lg:col-start-6">
                      <Reveal delay={1}>
                        <p className="lead text-pretty">{cat.description}</p>
                      </Reveal>
                      <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {cat.items.map((item, i) => (
                          <Reveal as="li" key={item} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                            <div
                              style={glowStyle(cat.hue)}
                              className="spotlight group flex h-full items-center gap-4 rounded-xl border border-line bg-paper-card px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgba(23,23,23,0.3)]"
                            >
                              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-300 ${h.tile} ${h.tileHover}`}>
                                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                              </span>
                              <span className="text-[15px] text-ink-soft transition-colors duration-300 group-hover:text-ink">{item}</span>
                            </div>
                          </Reveal>
                        ))}
                      </ul>
                      <Reveal delay={2}>
                        <div className={`mt-6 h-px w-full bg-gradient-to-r ${h.bar} opacity-30`} />
                      </Reveal>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection
        eyebrow="Not sure which fits?"
        title={
          <>
            Tell us the problem. We&apos;ll <span className="text-gradient-light">shape the work.</span>
          </>
        }
        description="We'll help you figure out the right shape of the engagement. No commitment required."
        cta={{ label: 'Start a conversation', path: '/start-project' }}
        secondary={{ label: 'Browse solutions', path: '/solutions' }}
      />
    </>
  );
}
