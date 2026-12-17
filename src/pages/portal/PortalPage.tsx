import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  LoaderCircle,
  LogOut,
  Receipt,
  UserRoundCheck,
  type LucideIcon,
} from 'lucide-react';
import { Aurora } from '@/components/Aurora';
import { navigate, redirect } from '@/lib/router';
import { CONTACT_SUPPORT_PATH } from '@/lib/contact';
import { getPortalBackend } from '@/lib/portal/backend';
import { PortalContext, usePortal } from '@/lib/portal/auth';
import { useAuthState } from '@/lib/portal/useAuthState';
import { setSessionHint } from '@/lib/portal/sessionHint';
import { useTabScroller } from '@/lib/useTabScroller';
import type { PortalSection } from '@/lib/portal/types';
import { CenteredSpinner, Notice, PreviewBanner, Unavailable } from '@/pages/portal/notices';
import { Overview } from '@/pages/portal/Overview';
import { Projects } from '@/pages/portal/Projects';
import { Files } from '@/pages/portal/Files';
import { Invoices } from '@/pages/portal/Invoices';
import { Support } from '@/pages/portal/Support';

const SECTIONS: { id: PortalSection; label: string; icon: LucideIcon; path: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/portal' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, path: '/portal/projects' },
  { id: 'files', label: 'Files', icon: FileText, path: '/portal/files' },
  { id: 'invoices', label: 'Invoices', icon: Receipt, path: '/portal/invoices' },
  { id: 'support', label: 'Support', icon: LifeBuoy, path: '/portal/support' },
];

export function PortalPage({ section }: { section: PortalSection }) {
  const backend = useMemo(() => getPortalBackend(), []);
  const { auth } = useAuthState(backend);

  // Signed out: go to the login page, and come back to this section afterwards.
  useEffect(() => {
    if (auth.status === 'signed-out') {
      redirect(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [auth.status]);

  const signOut = useCallback(async () => {
    if (!backend) return;
    await backend.signOut();
    setSessionHint(false);
    navigate('/login');
  }, [backend]);

  const ctx = useMemo(
    () => (backend && auth.status === 'signed-in' ? { backend, user: auth.user, signOut } : null),
    [backend, auth, signOut]
  );

  if (auth.status === 'unavailable' || !backend) return <Unavailable />;

  return (
    <>
      {backend.mode === 'preview' && <PreviewBanner />}
      {(auth.status === 'loading' || auth.status === 'signed-out') && <CenteredSpinner label="Checking your session…" />}
      {ctx && !ctx.user.linked && <AccountReady name={ctx.user.fullName} email={ctx.user.email} onSignOut={signOut} />}
      {ctx && ctx.user.linked && (
        <PortalContext.Provider value={ctx}>
          <Shell section={section} />
        </PortalContext.Provider>
      )}
    </>
  );
}

/* ───────────────────────────── Signed-in shell ───────────────────────────── */

function Shell({ section }: { section: PortalSection }) {
  const { user, signOut } = usePortal();
  const [signingOut, setSigningOut] = useState(false);
  const firstName = (user.fullName || user.email).split(/[\s@]/)[0];
  const tabRow = useTabScroller<HTMLElement>(section);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <Aurora />
        <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-60" />
        <div className="container-edge relative py-12 lg:py-16">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="pill">
                <span className="live-dot bg-emerald-500" />
                Client portal
              </span>
              <h1 className="mt-6 h-display text-4xl sm:text-5xl">
                Welcome back, <span className="text-gradient">{firstName}.</span>
              </h1>
              <p className="mt-3 text-sm text-ink-muted">
                {user.clientName ? `${user.clientName} · ` : ''}
                {user.email}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button type="button" onClick={() => navigate('/reset-password')} className="btn-secondary">
                Change password
              </button>
              <button
                type="button"
                onClick={async () => {
                  setSigningOut(true);
                  await signOut();
                }}
                disabled={signingOut}
                className="btn-secondary disabled:opacity-60"
              >
                {signingOut ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                Log out
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section tabs */}
      <div className="sticky top-16 z-30 border-b border-line bg-paper/80 backdrop-blur-xl lg:top-[72px]">
        <div className="container-edge">
          <nav ref={tabRow} aria-label="Client portal" className="tab-scroller -mx-2 flex gap-1 overflow-x-auto py-3">
            {SECTIONS.map(({ id, label, icon: Icon, path }) => {
              const on = id === section;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(path)}
                  aria-current={on ? 'page' : undefined}
                  data-active={on || undefined}
                  className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                    on
                      ? 'bg-ink text-paper shadow-[0_8px_20px_-10px_rgba(23,23,23,0.5)]'
                      : 'text-ink-muted hover:bg-ink/[0.04] hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="container-edge py-10 lg:py-14">
        <div key={section} className="animate-fade-up">
          {section === 'overview' && <Overview />}
          {section === 'projects' && <Projects />}
          {section === 'files' && <Files />}
          {section === 'invoices' && <Invoices />}
          {section === 'support' && <Support />}
        </div>
      </div>
    </>
  );
}

/* ───────────────── Signed up, not yet connected to a client ───────────────── */

function AccountReady({ name, email, onSignOut }: { name: string | null; email: string; onSignOut: () => void }) {
  const firstName = (name || email).split(/[\s@]/)[0];
  return (
    <Notice icon={UserRoundCheck} title={`Welcome, ${firstName}. Your account is ready.`}>
      <p>
        You&apos;re logged in as {email}. Once we connect your account to your company&apos;s workspace, your projects,
        files and invoices will appear here.
      </p>
      <p className="mt-3">Starting something new, or already working with us? Let us know so we can connect you.</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button type="button" onClick={() => navigate('/start-project')} className="btn-primary">
          Start a Project
          <ArrowUpRight className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => navigate(CONTACT_SUPPORT_PATH)} className="btn-secondary">
          Contact &amp; Support
        </button>
      </div>
      <button
        type="button"
        onClick={onSignOut}
        className="touch-target mt-6 inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
      >
        <LogOut className="h-4 w-4" />
        Log out
      </button>
    </Notice>
  );
}
