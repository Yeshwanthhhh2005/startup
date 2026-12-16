import { useMemo, useState } from 'react';
import { CircleCheck, KeyRound, LoaderCircle, TriangleAlert } from 'lucide-react';
import { Aurora } from '@/components/Aurora';
import { navigate, redirect } from '@/lib/router';
import { getPortalBackend } from '@/lib/portal/backend';
import { useAuthState } from '@/lib/portal/useAuthState';
import { passwordMeetsRules } from '@/lib/portal/password';
import { AUTH_LINK_TYPE_KEY } from '@/lib/portal/sessionHint';
import type { PortalBackend } from '@/lib/portal/types';
import { PasswordInput } from '@/pages/portal/PasswordInput';
import { CenteredSpinner, Notice, PreviewBanner, Unavailable } from '@/pages/portal/notices';

/** Reached from a password-reset or invite email (or directly, to change a password while logged in). */
export function ResetPasswordPage() {
  const backend = useMemo(() => getPortalBackend(), []);
  const { auth } = useAuthState(backend);
  const isInvite = useMemo(() => window.sessionStorage.getItem(AUTH_LINK_TYPE_KEY) === 'invite', []);

  if (auth.status === 'unavailable' || !backend) return <Unavailable />;

  return (
    <>
      {backend.mode === 'preview' && <PreviewBanner />}
      {auth.status === 'loading' && <CenteredSpinner label="Checking your link…" />}
      {auth.status === 'signed-out' && (
        <Notice icon={TriangleAlert} title="This link has expired">
          <p>Password links work once and only for a short time. Request a new one and use it straight away.</p>
          <button type="button" onClick={() => navigate('/login?view=forgot')} className="btn-primary mt-8">
            Request a new link
          </button>
        </Notice>
      )}
      {auth.status === 'signed-in' && <NewPasswordForm backend={backend} email={auth.user.email} isInvite={isInvite} />}
    </>
  );
}

function NewPasswordForm({ backend, email, isInvite }: { backend: PortalBackend; email: string; isInvite: boolean }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!passwordMeetsRules(password)) {
      setError('Your password needs to meet all the requirements below the field.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords don’t match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await backend.updatePassword(password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      window.sessionStorage.removeItem(AUTH_LINK_TYPE_KEY);
      setDone(true);
      window.setTimeout(() => redirect('/portal'), 1200);
    } catch {
      setError('Something went wrong. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="relative overflow-hidden">
      <Aurora />
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-60" />
      <div className="container-edge relative flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-md rounded-3xl border border-line bg-paper-card p-6 shadow-[0_30px_80px_-50px_rgba(23,23,23,0.35)] sm:p-10">
          {done ? (
            <div className="text-center">
              <span className="mx-auto flex h-14 w-14 animate-pop-in items-center justify-center rounded-full bg-gradient-to-br from-accent via-accent-violet to-accent-cyan text-white">
                <CircleCheck className="h-6 w-6" />
              </span>
              <h1 className="mt-6 h-section text-2xl">Password saved</h1>
              <p className="mt-3 text-sm text-ink-muted">Taking you to your portal…</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-accent ring-1 ring-inset ring-blue-100">
                <KeyRound className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h1 className="mt-6 h-section text-2xl">{isInvite ? 'Set your password' : 'Choose a new password'}</h1>
              <p className="mt-2 text-sm text-ink-muted">
                {isInvite ? 'Welcome! ' : ''}You&apos;ll use it with {email} to log in next time.
              </p>

              <label className="mt-8 block">
                <span className="text-sm font-medium text-ink">New password</span>
                <div className="mt-2">
                  <PasswordInput
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    showRules
                  />
                </div>
              </label>
              <label className="mt-5 block">
                <span className="text-sm font-medium text-ink">Confirm password</span>
                <div className="mt-2">
                  <PasswordInput
                    value={confirm}
                    onChange={setConfirm}
                    autoComplete="new-password"
                    placeholder="Type it again"
                    invalid={confirm.length > 0 && confirm !== password}
                  />
                </div>
              </label>

              {error && (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70">
                {busy ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  'Save password'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
