import { type ReactNode } from 'react';
import { Check } from 'lucide-react';

/**
 * Animated, CSS-only system diagram for the hero: counter-rotating orbits
 * carrying labelled nodes (labels stay upright), a spinning gradient core,
 * scanning crosshairs and two floating "telemetry" cards.
 */
export function HeroVisual() {
  return (
    <div className="relative aspect-square w-full max-w-[520px]">
      {/* Ambient glow */}
      <div className="blob blob-violet inset-[2%] animate-pulse-soft" />
      <div className="blob blob-blue inset-[20%] animate-pulse-soft" style={{ animationDelay: '-2s' }} />

      {/* Outer dashed ring */}
      <div className="absolute inset-0 animate-[orbit_120s_linear_infinite] rounded-full border border-dashed border-line-strong" />

      {/* Tick marks */}
      <div className="absolute inset-0 animate-[orbit-rev_90s_linear_infinite]">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 flex h-1/2 w-px origin-top flex-col justify-end"
            style={{ transform: `translate(-50%, 0) rotate(${(i * 360) / 24}deg)` }}
          >
            <div className={`w-px ${i % 6 === 0 ? 'h-3 bg-ink/30' : 'h-1.5 bg-line-strong'}`} />
          </div>
        ))}
      </div>

      {/* Crosshairs with scanning light */}
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 overflow-hidden bg-gradient-to-b from-transparent via-line to-transparent">
        <div className="h-1/4 w-px animate-[scan-y_5s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-accent-violet to-transparent" />
      </div>
      <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 overflow-hidden bg-gradient-to-r from-transparent via-line to-transparent">
        <div className="h-px w-1/4 animate-[scan-x_6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-accent to-transparent" style={{ animationDelay: '-2s' }} />
      </div>

      {/* Orbit 1 */}
      <Orbit inset="9%" duration={46} delay={-8}>
        <Node position="top" dot="bg-accent" label="AI" glow="rgba(29,78,216,0.18)" />
        <Node position="bottom" dot="bg-accent-cyan" label="AUTO" glow="rgba(8,145,178,0.18)" />
      </Orbit>

      {/* Orbit 2 (counter-rotating) */}
      <Orbit inset="23%" duration={32} delay={-20} reverse>
        <Node position="top" dot="bg-accent-violet" label="RAG" glow="rgba(124,58,237,0.18)" />
        <Node position="bottom" dot="bg-amber-500" label="AGENTS" glow="rgba(217,119,6,0.18)" />
      </Orbit>

      {/* Core */}
      <div className="absolute inset-[37%] rounded-full border border-ink/10 bg-paper-card shadow-[0_30px_70px_-30px_rgba(76,29,149,0.45)]" />
      <div className="absolute inset-[41.5%] animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#1d4ed8,#7c3aed,#0891b2,#1d4ed8)]" />
      <div className="absolute inset-[44.5%] rounded-full bg-ink" />
      <div className="absolute inset-[48.5%] rounded-full bg-paper">
        <span className="absolute inset-0 animate-[pulse-ring_2.4s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-paper" />
      </div>

      {/* Coordinate label */}
      <div className="absolute bottom-0 left-0 border-l border-ink/15 pl-3">
        <p className="font-mono text-2xs tracking-wider text-ink-faint">00°00′N · 00°00′E</p>
        <p className="mt-1 font-mono text-2xs tracking-wider text-ink-muted">GLOBAL · ENGINEERING</p>
      </div>

      {/* Floating telemetry cards */}
      <FloatCard className="-left-2 top-[8%] sm:-left-8" delay="0s">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
        <div>
          <p className="font-mono text-[11px] text-ink">agent.plan()</p>
          <p className="font-mono text-[10px] text-ink-faint">4 steps · ready</p>
        </div>
      </FloatCard>

      <FloatCard className="-right-2 bottom-[10%] sm:-right-6" delay="-3.5s">
        <div className="flex h-6 items-end gap-[3px]">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className="w-[4px] origin-bottom rounded-sm bg-gradient-to-t from-accent to-accent-violet"
              style={{
                height: '100%',
                animation: `bar-grow ${1.6 + (i % 3) * 0.4}s ease-in-out ${-i * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
        <div>
          <p className="font-mono text-[11px] text-ink">eval.pipeline</p>
          <p className="font-mono text-[10px] text-emerald-600">● passing</p>
        </div>
      </FloatCard>
    </div>
  );
}

function Orbit({
  inset,
  duration,
  delay = 0,
  reverse = false,
  children,
}: {
  inset: string;
  duration: number;
  delay?: number;
  reverse?: boolean;
  children: ReactNode;
}) {
  const spin = `${reverse ? 'orbit-rev' : 'orbit'} ${duration}s linear ${delay}s infinite`;
  return (
    <div className="absolute rounded-full border border-ink/[0.13]" style={{ inset, animation: spin }}>
      {/* Pass the counter-spin to nodes through a CSS variable */}
      <div
        className="absolute inset-0"
        style={{ ['--counter' as string]: `${reverse ? 'orbit' : 'orbit-rev'} ${duration}s linear ${delay}s infinite` }}
      >
        {children}
      </div>
    </div>
  );
}

function Node({
  position,
  dot,
  label,
  glow,
}: {
  position: 'top' | 'bottom';
  dot: string;
  label: string;
  glow: string;
}) {
  return (
    <div
      className={`absolute left-1/2 -translate-x-1/2 ${
        position === 'top' ? 'top-0 -translate-y-1/2' : 'bottom-0 translate-y-1/2'
      }`}
    >
      <div style={{ animation: 'var(--counter)' }}>
        <div
          className="flex items-center gap-2 rounded-full border border-line bg-paper-card/90 py-1 pl-1.5 pr-3 backdrop-blur"
          style={{ boxShadow: `0 0 0 4px ${glow}, 0 8px 20px -10px rgba(23,23,23,0.25)` }}
        >
          <span className={`h-2 w-2 rounded-full ${dot}`} />
          <span className="font-mono text-2xs font-medium tracking-wider text-ink-soft">{label}</span>
        </div>
      </div>
    </div>
  );
}

function FloatCard({
  className = '',
  delay,
  children,
}: {
  className?: string;
  delay: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute hidden items-center gap-3 rounded-xl border border-line bg-paper-card/85 px-3 py-2.5 shadow-[0_18px_40px_-18px_rgba(23,23,23,0.3)] backdrop-blur-md sm:flex animate-float ${className}`}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}
