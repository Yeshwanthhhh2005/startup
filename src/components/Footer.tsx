import { ArrowUpRight, LifeBuoy } from 'lucide-react';
import { LogoMark, Wordmark } from '@/components/Logo';
import { navigate } from '@/lib/router';
import { SERVICE_CATEGORIES } from '@/lib/content';
import { CONTACT_SUPPORT_PATH } from '@/lib/contact';

const NAV = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'Our Approach', path: '/approach' },
  { label: 'About', path: '/about' },
  { label: 'Contact & Support', path: CONTACT_SUPPORT_PATH },
  { label: 'Client portal', path: '/portal' },
];

// Derived from the service catalogue so names and links always match the Services page.
const SERVICES = SERVICE_CATEGORIES.map((c) => ({ label: c.title, path: `/services#${c.id}` }));

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper-warm">
      {/* Gradient hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-violet/50 to-transparent" />
      <div className="blob blob-violet -right-60 -top-60 h-[36rem] w-[36rem] opacity-60" />

      <div className="container-edge relative pt-16 lg:pt-24">
        {/* Statement */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-line pb-14 lg:flex-row lg:items-end">
          <h2 className="h-display max-w-2xl text-4xl sm:text-5xl lg:text-6xl text-balance">
            Let&apos;s engineer <span className="text-gradient">what&apos;s next</span>, together.
          </h2>
          <button onClick={() => navigate('/start-project')} className="btn-primary shrink-0">
            Discuss your project
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-12 py-14 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            {/* Brand is display-only (not a link) */}
            <div className="flex cursor-default select-none items-center gap-2.5">
              <LogoMark className="h-7 w-7 text-ink" />
              <Wordmark />
            </div>
            <p className="mt-6 max-w-sm body-soft">
              An international technology services agency engineering intelligent software,
              AI systems, automation, and AI-driven marketing for businesses worldwide.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <span className="inline-flex items-center gap-2 text-2xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                <span className="live-dot bg-emerald-500" />
                Taking new projects
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 md:col-start-7">
            <p className="eyebrow">Navigate</p>
            <ul className="mt-5 space-y-3 touch:mt-3 touch:space-y-0">
              {NAV.map((n) => (
                <li key={n.path}>
                  <button onClick={() => navigate(n.path)} className="link-underline text-sm text-ink-soft touch:py-2.5">
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="md:col-span-3">
            <p className="eyebrow">Services</p>
            <ul className="mt-5 space-y-3 touch:mt-3 touch:space-y-0">
              {SERVICES.map((s) => (
                <li key={s.label}>
                  <button onClick={() => navigate(s.path)} className="link-underline text-left text-sm text-ink-soft touch:py-2.5">
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-6 border-t border-line py-8 sm:flex-row sm:items-center">
          <p className="text-2xs uppercase tracking-[0.16em] text-ink-faint">
            © {new Date().getFullYear()} Studio / Technology. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => navigate(CONTACT_SUPPORT_PATH)}
            className="touch-target group inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-accent"
          >
            <LifeBuoy className="h-4 w-4" />
            Contact &amp; Support
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div aria-hidden className="pointer-events-none relative -mb-[2vw] select-none overflow-hidden">
        <p className="whitespace-nowrap text-center font-display text-[13vw] font-semibold leading-[0.8] tracking-editorial text-transparent [-webkit-text-stroke:1px_rgba(23,23,23,0.08)]">
          STUDIO/TECH
        </p>
      </div>
    </footer>
  );
}
