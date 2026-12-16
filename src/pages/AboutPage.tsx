import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChartLine, Check, LifeBuoy, Moon, Scale, Sparkles, Sun } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { Aurora } from '@/components/Aurora';
import { navigate } from '@/lib/router';
import { CONTACT_SUPPORT_PATH } from '@/lib/contact';
import { HUES, glowStyle, type Hue } from '@/lib/hues';

const BELIEFS: { title: string; body: string; icon: typeof Sparkles; hue: Hue }[] = [
  {
    title: 'Technology should solve meaningful problems',
    icon: Sparkles,
    hue: 'violet',
    body: 'We are most interested in work that matters, where the outcome is measured in real value to real people and organizations, not in novelty for its own sake.',
  },
  {
    title: 'Simplify complexity, don’t perform it',
    icon: Scale,
    hue: 'cyan',
    body: 'The point of engineering is to make complex things manageable. Good systems feel quiet. We resist the urge to make things look more complicated than they are.',
  },
  {
    title: 'Create measurable value',
    icon: ChartLine,
    hue: 'emerald',
    body: 'If a system can’t be tied to a measurable outcome, we question whether it should be built. We help define what success looks like before we start.',
  },
];

const ENGINEERING_MINDSET = [
  'We default to boring, proven choices and reach for new ones only when they earn it.',
  'We write code that someone else will have to read at 2am, and optimize for that person.',
  'We build evaluation and observability in from the start, not as an afterthought.',
  'We prefer a working slice over an impressive plan.',
  'We are honest about what we don\'t know, and quick to say when something isn\'t working.',
];

const HOW_WE_WORK = [
  'Async-first communication with scheduled touchpoints.',
  'Shared documentation that stays current, not aspirational.',
  'Direct access to the people doing the work. No account-management layers.',
  'Flexible engagement: project, retainer, or embedded team.',
  'Time-zone-aware handoffs for continuous progress.',
];

const CLOCKS = [
  { city: 'San Francisco', tz: 'America/Los_Angeles' },
  { city: 'New York', tz: 'America/New_York' },
  { city: 'London', tz: 'Europe/London' },
  { city: 'Dubai', tz: 'Asia/Dubai' },
  { city: 'Bengaluru', tz: 'Asia/Kolkata' },
  { city: 'Singapore', tz: 'Asia/Singapore' },
];

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function WorldClocks() {
  const now = useNow();
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
      {CLOCKS.map((c) => {
        const time = new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: c.tz,
        }).format(now);
        const hour = Number(
          new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: c.tz }).format(now)
        );
        const day = hour >= 7 && hour < 19;
        const working = hour >= 9 && hour < 18;
        return (
          <li key={c.city} className="group bg-[#1b1b1d] p-5 transition-colors duration-300 hover:bg-[#222226]">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/50">{c.city}</span>
              {day ? (
                <Sun className="h-3.5 w-3.5 text-amber-300 transition-transform duration-700 group-hover:rotate-90" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-violet-300 transition-transform duration-700 group-hover:-rotate-12" />
              )}
            </div>
            <p className="mt-2 font-mono text-2xl font-medium tabular-nums tracking-tight text-paper">
              {time.split(':')[0]}
              <span className="animate-pulse text-white/40">:</span>
              {time.split(':')[1]}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/40">
              <span className={`h-1.5 w-1.5 rounded-full ${working ? 'bg-emerald-400' : 'bg-white/20'}`} />
              {working ? 'Working hours' : 'After hours'}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={
          <>
            A technology team at the intersection of{' '}
            <span className="text-gradient">software, AI, automation, and marketing.</span>
          </>
        }
        description="We exist to do serious engineering work for serious organizations: quietly, precisely, and well."
      >
        <Reveal delay={3}>
          <button
            type="button"
            onClick={() => navigate(CONTACT_SUPPORT_PATH)}
            className="btn-secondary mt-10"
          >
            <LifeBuoy className="h-4 w-4 text-accent" strokeWidth={2} />
            Contact &amp; Support
            <ArrowRight className="h-4 w-4" />
          </button>
        </Reveal>
      </PageHero>

      {/* Philosophy */}
      <section className="relative overflow-hidden">
        <div className="container-edge py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-accent via-accent-violet to-accent-cyan" />
                  <span className="eyebrow">Our philosophy</span>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={1}>
                <blockquote className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-4 -top-16 font-display text-[10rem] font-semibold leading-none text-gradient opacity-20 sm:-left-10"
                  >
                    “
                  </span>
                  <p className="relative h-display text-2xl leading-[1.25] sm:text-3xl lg:text-[2.25rem] text-balance">
                    We believe technology should <span className="text-gradient">solve meaningful problems</span>,{' '}
                    <span className="text-gradient">simplify complexity</span>, and create{' '}
                    <span className="text-gradient">measurable value</span>.
                  </p>
                </blockquote>
              </Reveal>
              <Reveal delay={2}>
                <p className="mt-8 lead text-pretty">
                  Everything we do follows from that belief. It shapes how we choose projects, how we
                  design systems, and how we measure whether something worked.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* What we believe */}
      <section className="relative border-t border-line bg-paper-warm/50">
        <div className="pointer-events-none absolute inset-0 grid-bg-fine mask-fade-b" />
        <div className="container-edge relative py-20 lg:py-28">
          <SectionHeading eyebrow="What we believe" title="Three convictions that shape the work." />
          <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {BELIEFS.map((b, i) => {
              const Icon = b.icon;
              const h = HUES[b.hue];
              return (
                <Reveal key={b.title} delay={((i % 3) + 1) as 1 | 2 | 3}>
                  <div
                    style={glowStyle(b.hue)}
                    className="spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper-card p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(23,23,23,0.22)] lg:p-10"
                  >
                    <span className={`icon-tile h-12 w-12 rounded-2xl ${h.tile} ${h.tileHover} group-hover:rotate-[-6deg] group-hover:scale-110`}>
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-8 h-section text-xl lg:text-2xl text-balance">{b.title}</h3>
                    <p className="mt-4 body-soft text-pretty">{b.body}</p>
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

      {/* How we work */}
      <section className="border-t border-line">
        <div className="container-edge py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading
                eyebrow="How we work"
                title="Remote-first, globally distributed, quietly effective."
                description="We work across time zones and cultures, which means we communicate in writing well, document as we go, and design workflows that don’t depend on everyone being in the same room."
              />
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <ul className="space-y-3">
                {HOW_WE_WORK.map((item, i) => (
                  <Reveal as="li" key={item} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                    <div className="group flex items-center gap-4 rounded-2xl border border-line bg-paper-card px-5 py-4 transition-all duration-300 hover:translate-x-1 hover:border-line-strong hover:shadow-[0_14px_30px_-22px_rgba(23,23,23,0.35)]">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-accent ring-1 ring-inset ring-blue-100 transition-all duration-300 group-hover:bg-accent group-hover:text-white group-hover:ring-accent">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                      <span className="text-[15px] text-ink-soft transition-colors group-hover:text-ink">{item}</span>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering mindset */}
      <section className="relative border-t border-line bg-paper-warm/50">
        <div className="container-edge py-20 lg:py-28">
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              eyebrow="Engineering mindset"
              title={
                <>
                  What <span className="text-gradient">“good engineering”</span> means to us.
                </>
              }
            />
            <Reveal delay={1}>
              <ul className="mt-12 space-y-px overflow-hidden rounded-2xl border border-line bg-line">
                {ENGINEERING_MINDSET.map((line, i) => (
                  <li
                    key={i}
                    className="group relative flex items-start gap-5 bg-paper-card px-6 py-5 transition-colors duration-300 hover:bg-paper lg:px-8 lg:py-6"
                  >
                    <span className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-gradient-to-b from-accent via-accent-violet to-accent-cyan transition-transform duration-500 group-hover:scale-y-100" />
                    <span className="num-tag mt-1 w-8 shrink-0 transition-colors duration-300 group-hover:text-accent-violet">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[15px] leading-relaxed text-ink-soft transition-colors duration-300 group-hover:text-ink">
                      {line}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Global collaboration */}
      <section className="py-16 lg:py-24">
        <div className="container-edge">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-paper sm:p-12 lg:p-16">
              <Aurora variant="dark" className="opacity-80" />
              <div className="pointer-events-none absolute inset-0 grid-bg-dark mask-radial" />
              <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="pill-dark">
                    <span className="live-dot bg-emerald-400" />
                    Global collaboration
                  </span>
                  <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.1] tracking-tightish text-paper lg:text-[2.75rem] text-balance">
                    Built to work with <span className="text-gradient-light">teams anywhere.</span>
                  </h2>
                  <p className="mt-5 text-lg font-light leading-relaxed text-white/60 text-pretty">
                    We work with startups, enterprises, and founders across regions and industries.
                    Distance is a logistics problem, not a quality one, and we’ve solved the
                    logistics.
                  </p>
                  <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
                    {[
                      ['Working model', 'Remote-first'],
                      ['Engagements', 'Project · Retainer · Team'],
                      ['Regions', 'Worldwide'],
                      ['Handoffs', 'Time-zone-aware'],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-white/40">{k}</dt>
                        <dd className="mt-0.5 text-paper">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <button onClick={() => navigate('/start-project')} className="btn-light mt-10">
                    Work with us
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="lg:col-span-6 lg:col-start-7">
                  <p className="mb-4 font-mono text-2xs tracking-wider text-white/40">ACROSS TIME ZONES · LIVE</p>
                  <WorldClocks />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
