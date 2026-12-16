import { ArrowRight, ArrowUpRight, Handshake, Layers, Target, Terminal, Users } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';
import { HeroVisual } from '@/components/HeroVisual';
import { Aurora } from '@/components/Aurora';
import { Marquee } from '@/components/Marquee';
import { CTASection } from '@/components/CTASection';
import { navigate } from '@/lib/router';
import { useReveal } from '@/lib/useReveal';
import { useCountUp } from '@/lib/useCountUp';
import { HUES, glowStyle, type Hue } from '@/lib/hues';
import {
  SERVICE_CATEGORIES,
  SOLUTIONS,
  TECH_STACK,
  PROCESS_STEPS,
  APPROACH_PHASES,
  exploreLink,
} from '@/lib/content';

const WHY = [
  {
    icon: Terminal,
    hue: 'blue' as Hue,
    title: 'Engineering-first mindset',
    body: 'We lead with technical judgment. Every decision is grounded in how systems actually behave in production, not how they demo.',
  },
  {
    icon: Target,
    hue: 'violet' as Hue,
    title: 'Designed around business requirements',
    body: 'Technology serves the business, not the other way around. We start from the problem and work backward to the right tools.',
  },
  {
    icon: Layers,
    hue: 'cyan' as Hue,
    title: 'Scalable, production-oriented development',
    body: 'We build for the environment your system will actually live in: observable, maintainable, and ready to grow.',
  },
  {
    icon: Users,
    hue: 'amber' as Hue,
    title: 'Human-led problem solving',
    body: 'Intelligent technology amplifies judgment; it does not replace it. Our teams stay accountable for the outcomes we ship.',
  },
  {
    icon: Handshake,
    hue: 'emerald' as Hue,
    title: 'Collaboration across the lifecycle',
    body: 'We work alongside your team from discovery through deployment and beyond, not as a black box, but as a partner.',
  },
];

const STATS = [
  { value: SERVICE_CATEGORIES.length, label: 'Disciplines under one roof' },
  { value: SOLUTIONS.length, label: 'Solution blueprints, ready to adapt' },
  { value: APPROACH_PHASES.length, label: 'Phases in our delivery lifecycle' },
  { value: TECH_STACK.reduce((n, g) => n + g.items.length, 0), label: 'Technologies in our core stack' },
];

const MARQUEE_ITEMS = SERVICE_CATEGORIES.flatMap((c) =>
  c.items.map((label) => ({ label, hue: c.hue }))
);

export function HomePage() {
  return (
    <>
      <Hero />
      <CapabilityTicker />
      <Capabilities />
      <WhyUs />
      <TechExpertise />
      <Process />
      <CTASection
        title={
          <>
            Have something <span className="text-gradient-light">ambitious</span> in mind?
          </>
        }
        description="Let's turn complex ideas into working technology. Tell us what you're building, and we'll tell you honestly how we'd approach it."
        cta={{ label: 'Discuss Your Project', path: '/start-project' }}
        secondary={{ label: 'See how we work', path: '/approach' }}
      />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Aurora />
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-70" />
      <div className="container-edge relative pt-16 pb-20 lg:pt-28 lg:pb-32">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="pill">
                <span className="live-dot" />
                International Technology &amp; AI Engineering
              </span>
            </Reveal>
            <Reveal delay={1}>
              <h1 className="mt-8 h-display text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[4.75rem] text-balance">
                Engineering <span className="text-gradient">what&apos;s next.</span>
              </h1>
            </Reveal>
            <Reveal delay={2}>
              <p className="mt-7 max-w-xl lead text-pretty">
                We design, engineer, and deploy intelligent software, AI systems,
                automation, and AI marketing solutions that help businesses move forward.
              </p>
            </Reveal>
            <Reveal delay={3}>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button onClick={() => navigate('/start-project')} className="btn-primary">
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button onClick={() => navigate('/services')} className="btn-secondary">
                  Explore Our Capabilities
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Reveal>
            <Reveal delay={4}>
              <div className="mt-14 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
                {[
                  { k: 'FOCUS', v: 'Software · AI · Automation · Marketing', dot: 'bg-accent' },
                  { k: 'REACH', v: 'Global, remote-first', dot: 'bg-accent-violet' },
                  { k: 'STAGE', v: 'Discovery → Production', dot: 'bg-accent-cyan' },
                ].map((m) => (
                  <div key={m.k} className="group bg-paper-card/80 px-4 py-4 backdrop-blur transition-colors duration-300 hover:bg-paper-card sm:px-5">
                    <p className="flex items-center gap-2 font-mono text-2xs tracking-wider text-ink-faint">
                      <span className={`h-1 w-1 rounded-full ${m.dot} transition-transform duration-300 group-hover:scale-[2]`} />
                      {m.k}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-snug text-ink-soft sm:text-sm">{m.v}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={2} className="flex justify-center lg:justify-end">
              <HeroVisual />
            </Reveal>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <div className="flex h-9 w-5 justify-center rounded-full border border-line-strong pt-1.5">
          <span className="h-1.5 w-0.5 animate-[float_1.8s_ease-in-out_infinite] rounded-full bg-ink-muted" />
        </div>
      </div>
    </section>
  );
}

function CapabilityTicker() {
  return (
    <section className="border-y border-line bg-paper-card/60 py-5">
      <div className="flex items-center">
        <div className="hidden shrink-0 items-center gap-3 border-r border-line pl-12 pr-8 xl:flex">
          <span className="num-tag">WHAT WE BUILD</span>
        </div>
        <div className="min-w-0 flex-1">
          <Marquee items={MARQUEE_ITEMS} />
        </div>
      </div>
    </section>
  );
}

function Capabilities() {
  return (
    <section className="relative">
      <div className="container-edge py-20 lg:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Capabilities"
            title={
              <>
                Five disciplines, <span className="text-gradient">one engineering team.</span>
              </>
            }
            description="We bring software engineering, applied AI, automation, model work, and AI marketing under a single roof, so complex systems get built by people who talk to each other."
          />
          <Reveal delay={2} className="shrink-0">
            {exploreLink('Explore all services', '/services')}
          </Reveal>
        </div>

        {/* Compact overview: the full detail lives on the Services page, each card links there. */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICE_CATEGORIES.map((cat, i) => {
            const h = HUES[cat.hue];
            const Icon = cat.icon;
            // An odd card out at the end spans the row on the two-column layout.
            const lastOdd = i === SERVICE_CATEGORIES.length - 1 && SERVICE_CATEGORIES.length % 2 === 1;
            return (
              <Reveal
                key={cat.id}
                delay={((i % 5) + 1) as 1 | 2 | 3 | 4 | 5}
                className={lastOdd ? 'sm:col-span-2 lg:col-span-1' : ''}
              >
                <button
                  type="button"
                  onClick={() => navigate('/services#' + cat.id)}
                  style={glowStyle(cat.hue)}
                  className="spotlight group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-line bg-paper-card p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(23,23,23,0.22)] lg:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className={`icon-tile ${h.tile} ${h.tileHover} group-hover:rotate-[-6deg] group-hover:scale-110`}>
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="num-tag">{cat.index}</span>
                  </div>

                  <h3 className="mt-8 font-display text-lg font-semibold leading-snug tracking-tightish text-ink text-balance">
                    {cat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted text-pretty">{cat.tagline}</p>

                  <span className={`mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-medium ${h.text}`}>
                    View service
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>

                  <span
                    className={`absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r ${h.bar} transition-transform duration-700 ease-out group-hover:scale-x-100`}
                  />
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label, index }: { value: number; label: string; index: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>({ threshold: 0.4 });
  const n = useCountUp(value, visible, 1400 + index * 200);
  return (
    <div ref={ref} className="group relative bg-[#1b1b1d] px-6 py-8 transition-colors duration-500 hover:bg-[#202024] lg:px-8 lg:py-10">
      <p className="font-display text-5xl font-semibold tracking-editorial text-gradient-light lg:text-6xl">
        {String(n).padStart(2, '0')}
      </p>
      <p className="mt-3 max-w-[14rem] text-sm leading-relaxed text-white/55">{label}</p>
      <span className="absolute inset-x-6 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-accent-violet to-accent-cyan transition-transform duration-700 group-hover:scale-x-100 lg:inset-x-8" />
    </div>
  );
}

function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <Aurora variant="dark" className="opacity-70" />
      <div className="pointer-events-none absolute inset-0 grid-bg-dark mask-fade-b" />
      <div className="container-edge relative py-20 lg:py-28">
        {/* Stats band */}
        <Reveal>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <Stat key={s.label} value={s.value} label={s.label} index={i} />
            ))}
          </div>
        </Reveal>

        <div className="mt-20 grid grid-cols-1 gap-12 lg:mt-28 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                tone="dark"
                eyebrow="Why work with us"
                title={
                  <>
                    A partner that takes the <span className="text-gradient-light">engineering</span> seriously.
                  </>
                }
                description="The difference between a system that works in a demo and one that works in production is everything. That gap is where we operate."
              />
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ul className="space-y-3">
              {WHY.map((item, i) => {
                const Icon = item.icon;
                const h = HUES[item.hue];
                return (
                  <Reveal as="li" key={item.title} delay={((i % 3) + 1) as 1 | 2 | 3}>
                    <div
                      style={glowStyle(item.hue)}
                      className="spotlight spotlight-dark group flex gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 transition-all duration-500 hover:border-white/15 hover:bg-white/[0.04] lg:p-7"
                    >
                      <span className={`icon-tile ${h.darkTile} group-hover:scale-110`}>
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="num-tag text-white/30">{String(i + 1).padStart(2, '0')}</span>
                          <h3 className="text-lg font-medium tracking-tightish text-paper">{item.title}</h3>
                        </div>
                        <p className="mt-2 text-[15px] leading-relaxed text-white/55">{item.body}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function TechExpertise() {
  return (
    <section>
      <div className="container-edge py-20 lg:py-28">
        <SectionHeading
          eyebrow="Technical expertise"
          title="The stack we build with."
          description="A measured set of tools chosen for reliability and longevity, not novelty. We pick what fits the problem, and we are honest when something new is the wrong call."
        />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECH_STACK.map((group, i) => {
            const Icon = group.icon;
            const h = HUES[group.hue];
            return (
              <Reveal key={group.group} delay={((i % 3) + 1) as 1 | 2 | 3}>
                <div
                  style={glowStyle(group.hue)}
                  className="spotlight group h-full rounded-2xl border border-line bg-paper-card p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(23,23,23,0.25)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`icon-tile h-10 w-10 ${h.tile} ${h.tileHover}`}>
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      </span>
                      <p className="font-display text-base font-semibold tracking-tightish text-ink">{group.group}</p>
                    </div>
                    <span className="num-tag">{String(group.items.length).padStart(2, '0')}</span>
                  </div>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="cursor-default rounded-lg border border-line bg-paper px-3 py-1.5 text-sm text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Process() {
  const { ref, visible } = useReveal<HTMLDivElement>({ threshold: 0.3 });
  return (
    <section className="relative border-t border-line bg-paper-warm/50">
      <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b" />
      <div className="container-edge relative py-20 lg:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Engagement process"
            title="A clear path from idea to production."
            description="No black boxes. You always know where the project stands, what comes next, and why."
          />
          <Reveal delay={2} className="shrink-0">
            {exploreLink('See the full lifecycle', '/approach')}
          </Reveal>
        </div>

        <div ref={ref} className="relative mt-16">
          {/* Connector (desktop) */}
          <div className="absolute left-7 right-7 top-7 hidden h-px bg-line-strong lg:block" />
          <div
            className="absolute left-7 right-7 top-7 hidden h-px origin-left bg-gradient-to-r from-accent via-accent-violet to-accent-cyan transition-transform duration-[2000ms] ease-out lg:block"
            style={{ transform: `scaleX(${visible ? 1 : 0})` }}
          />

          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.index}
                  className="group relative transition-all duration-700"
                  style={{
                    transitionDelay: `${300 + i * 350}ms`,
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'none' : 'translateY(16px)',
                  }}
                >
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-paper-card text-ink shadow-[0_10px_24px_-14px_rgba(23,23,23,0.3)] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-transparent group-hover:text-white">
                    <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent via-accent-violet to-accent-cyan opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <Icon className="relative h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <div className="mt-6 rounded-2xl border border-transparent pr-2 transition-colors duration-500">
                    <span className="font-mono text-xs font-medium text-ink-faint">STEP {step.index}</span>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tightish text-ink">{step.title}</h3>
                    <p className="mt-3 body-soft">{step.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
