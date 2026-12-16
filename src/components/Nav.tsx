import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CircleUserRound, LogIn, Menu, X } from 'lucide-react';
import { LogoMark, Wordmark } from '@/components/Logo';
import { navigate, useRoute } from '@/lib/router';
import { useSessionHint } from '@/lib/portal/sessionHint';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'Our Approach', path: '/approach' },
  { label: 'About', path: '/about' },
];

export function Nav() {
  const [route] = useRoute();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 12);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [route]);

  const isActive = (path: string) =>
    (path === '/' && route.name === 'home') ||
    (path !== '/' && route.name === path.slice(1)) ||
    // Contact & Support is reached from the About page, so it keeps About highlighted
    (path === '/about' && route.name === 'contact-support');

  // "Log in" for visitors, "My portal" once signed in.
  const signedIn = useSessionHint();
  const account = signedIn
    ? { label: 'My portal', icon: CircleUserRound, path: '/portal' }
    : { label: 'Log in', icon: LogIn, path: '/login' };
  const AccountIcon = account.icon;
  const accountActive = route.name === 'login' || route.name === 'portal' || route.name === 'reset-password';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-line/80 bg-paper/80 shadow-[0_8px_30px_-20px_rgba(23,23,23,0.25)] backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav className="container-edge flex h-16 items-center justify-between lg:h-[72px]">
          {/* Brand is display-only (not a link); use the "Home" nav item to go home */}
          <div className="flex cursor-default select-none items-center gap-2.5">
            <LogoMark className="h-7 w-7 text-ink" />
            <Wordmark />
          </div>

          <ul className="hidden items-center gap-1 rounded-full border border-transparent p-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-all duration-300 xl:px-4 ${
                      active
                        ? 'bg-ink/[0.06] text-ink'
                        : 'text-ink-muted hover:bg-ink/[0.03] hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-accent to-accent-violet" />
                    )}
                    {link.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            {/* Icon-only between lg and xl so the bar stays on one line; full label from xl */}
            <button
              type="button"
              onClick={() => navigate(account.path)}
              aria-label={account.label}
              title={account.label}
              aria-current={accountActive ? 'page' : undefined}
              className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border text-sm font-medium transition-all duration-300 hover:-translate-y-px w-11 xl:w-auto xl:px-5 ${
                accountActive
                  ? 'border-ink bg-ink/[0.06] text-ink'
                  : 'border-line-strong bg-paper-card/70 text-ink hover:border-ink hover:bg-paper-card'
              }`}
            >
              <AccountIcon className="h-4 w-4" strokeWidth={2} />
              <span className="hidden xl:inline">{account.label}</span>
            </button>
            <button onClick={() => navigate('/start-project')} className="btn-primary whitespace-nowrap">
              Start a Project
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper-card/70 text-ink backdrop-blur lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Scroll progress */}
        <div
          ref={progressRef}
          aria-hidden
          className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-accent via-accent-violet to-accent-cyan"
          style={{ transform: 'scaleX(0)' }}
        />
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 overflow-hidden bg-paper transition-opacity duration-500 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="blob blob-violet -right-40 -top-20 h-[30rem] w-[30rem] animate-drift" />
          <div className="blob blob-cyan -bottom-40 -left-32 h-[28rem] w-[28rem] animate-drift" style={{ animationDelay: '-9s' }} />
          <div className="relative flex h-full flex-col px-6 pt-24 pb-10">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link, i) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="group flex w-full items-center justify-between border-b border-line py-5 text-left transition-all duration-500"
                    style={{
                      transitionDelay: open ? `${120 + i * 60}ms` : '0ms',
                      opacity: open ? 1 : 0,
                      transform: open ? 'translateY(0)' : 'translateY(8px)',
                    }}
                  >
                    <span className="flex items-center gap-4">
                      <span className="num-tag">{String(i + 1).padStart(2, '0')}</span>
                      <span
                        className={`font-display text-2xl font-semibold tracking-tightish ${
                          isActive(link.path) ? 'text-gradient' : 'text-ink'
                        }`}
                      >
                        {link.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-auto space-y-3 pt-8">
              <button type="button" onClick={() => navigate(account.path)} className="btn-secondary w-full">
                <AccountIcon className="h-4 w-4" />
                {account.label}
              </button>
              <button onClick={() => navigate('/start-project')} className="btn-primary w-full">
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <p className="mt-6 flex items-center gap-2 text-2xs uppercase tracking-[0.18em] text-ink-faint">
                <span className="live-dot bg-emerald-500" />
                Available worldwide
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
