import { useEffect, useRef, useState } from 'react';
import { Check, Eye, ShieldCheck, Users } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { CTASection } from '@/components/CTASection';
import { SectionHeading } from '@/components/SectionHeading';
import { APPROACH_PHASES } from '@/lib/content';
import { HUES, glowStyle, type Hue } from '@/lib/hues';

const PRINCIPLES: { title: string; body: string; icon: typeof Eye; hue: Hue }[] = [
  {
    title: 'Transparency',
    icon: Eye,
    hue: 'blue',
    body: 'You see the decisions, the trade-offs, and the reasoning behind them. No vague status reports.',
  },
  {
    title: 'Collaboration',
    icon: Users,
    hue: 'violet',
    body: 'We work with your team, not around it. Knowledge transfers as we go, not at the end.',
  },
  {
    title: 'Engineering quality',
    icon: ShieldCheck,
    hue: 'emerald',
    body: 'Tests, evaluation, observability, and documentation are part of the work, not extras billed separately.',
  },
];

/** Tracks how far the reader has scrolled through the timeline. */
function useTimelineProgress(count: number) {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const list = listRef.current;
      if (!list) return;
      const anchor = window.innerHeight * 0.55;
      const rect = list.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
      if (fillRef.current) fillRef.current.style.transform = `translateX(-50%) scaleY(${progress})`;

      const items = Array.from(list.querySelectorAll(':scope > li'));
      let idx = -1;
      items.forEach((item, i) => {
        if (item.getBoundingClientRect().top < anchor) idx = i;
      });
      setActive(Math.min(idx, count - 1));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [count]);

  return { listRef, fillRef, active };
}

export function ApproachPage() {
  const { listRef, fillRef, active } = useTimelineProgress(APPROACH_PHASES.length);
  const current = APPROACH_PHASES[Math.max(0, active)];
  const pct = Math.round(((active + 1) / APPROACH_PHASES.length) * 100);

  return (
    <>
      <PageHero
        eyebrow="Our Approach"
        title={
          <>
            A measured, transparent path from <span className="text-gradient">idea to production.</span>
          </>
        }
        description="Complex systems fail at the seams: between phases, between teams, between demo and reality. Our lifecycle is designed to make those seams visible and hold them together."
        meta={[
          { label: 'PHASES', value: '09' },
          { label: 'CADENCE', value: 'Iterative, observable' },
          { label: 'COLLABORATION', value: 'Embedded with your team' },
        ]}
      />

      {/* Lifecycle */}
      <section>
        <div className="container-edge py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Sticky rail */}
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  eyebrow="The lifecycle"
                  title="Nine phases, one continuous loop."
                  description="Each phase has a clear purpose and a clear definition of done. We move through them in order, but the loop never really closes. Production systems keep evolving."
                />

                {/* Live progress card (desktop) */}
                <Reveal delay={3} className="hidden lg:block">
                  <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-paper-card p-6">
                    <div className="flex items-center justify-between">
                      <span className="num-tag">NOW READING</span>
                      <span className="font-mono text-2xs text-ink-muted">{pct > 0 ? pct : 0}%</span>
                    </div>
                    <div className="mt-4 flex items-baseline gap-3">
                      <span className="font-display text-4xl font-semibold tracking-editorial text-gradient">
                        {active < 0 ? '00' : current.index}
                      </span>
                      <span className="font-mono text-xs text-ink-faint">/ 09</span>
                    </div>
                    <p key={current.index} className="mt-2 animate-fade-up font-medium text-ink">
                      {active < 0 ? 'Scroll to begin' : current.title}
                    </p>
                    <div className="mt-5 flex gap-1">
                      {APPROACH_PHASES.map((p, i) => (
                        <span
                          key={p.index}
                          className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                            i <= active ? 'bg-gradient-to-r from-accent to-accent-violet' : 'bg-line'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <ol ref={listRef} className="relative">
                {/* Track + fill */}
                <div className="absolute bottom-5 left-5 top-5 w-px -translate-x-1/2 bg-line" />
                <div
                  ref={fillRef}
                  className="absolute bottom-5 left-5 top-5 w-[2px] origin-top -translate-x-1/2 bg-gradient-to-b from-accent via-accent-violet to-accent-cyan"
                  style={{ transform: 'translateX(-50%) scaleY(0)' }}
                />
                {APPROACH_PHASES.map((phase, i) => {
                  const done = i < active;
                  const on = i === active;
                  return (
                    <li key={phase.index} className="group relative grid grid-cols-[auto_1fr] gap-6 pb-10 last:pb-0">
                      <div
                        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-medium transition-all duration-500 ${
                          on
                            ? 'scale-110 border-transparent bg-ink text-paper shadow-[0_0_0_6px_rgba(124,58,237,0.12)]'
                            : done
                              ? 'border-transparent bg-gradient-to-br from-accent to-accent-violet text-white'
                              : 'border-line bg-paper text-ink-soft group-hover:border-ink group-hover:text-ink'
                        }`}
                      >
                        {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : phase.index}
                      </div>
                      <div
                        className={`rounded-2xl border p-5 transition-all duration-500 lg:p-6 ${
                          on
                            ? 'border-line bg-paper-card shadow-[0_20px_40px_-28px_rgba(23,23,23,0.3)]'
                            : 'border-transparent'
                        }`}
                      >
                        <h3
                          className={`font-display text-lg font-semibold tracking-tightish transition-colors duration-500 ${
                            on || done ? 'text-ink' : 'text-ink-soft'
                          }`}
                        >
                          {phase.title}
                        </h3>
                        <p className="mt-2 body-soft">{phase.description}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="relative border-t border-line bg-paper-warm/50">
        <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b" />
        <div className="container-edge relative py-20 lg:py-28">
          <SectionHeading
            align="center"
            eyebrow="How we work"
            title={
              <>
                Three principles we <span className="text-gradient">don&apos;t compromise on.</span>
              </>
            }
          />

          <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => {
              const Icon = p.icon;
              const h = HUES[p.hue];
              return (
                <Reveal key={p.title} delay={((i % 3) + 1) as 1 | 2 | 3}>
                  <div
                    style={glowStyle(p.hue)}
                    className="spotlight group relative h-full overflow-hidden rounded-3xl border border-line bg-paper-card p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(23,23,23,0.22)] lg:p-10"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`icon-tile h-12 w-12 rounded-2xl ${h.tile} ${h.tileHover} group-hover:scale-110`}>
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <span className="num-tag">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="mt-8 h-section text-2xl">{p.title}</h3>
                    <p className="mt-3 body-soft">{p.body}</p>
                    <span
                      className={`absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r ${h.bar} transition-transform duration-700 ease-out group-hover:scale-x-100`}
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection
        eyebrow="Walk it through with us"
        title={
          <>
            Want to see how we&apos;d approach <span className="text-gradient-light">your project?</span>
          </>
        }
        description="We'll walk through the lifecycle with your context in mind. No commitment required."
        cta={{ label: 'Start a Project', path: '/start-project' }}
      />
    </>
  );
}
