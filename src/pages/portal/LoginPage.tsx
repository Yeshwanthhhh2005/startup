import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  FileText,
  FolderKanban,
  LifeBuoy,
  LoaderCircle,
  Lock,
  Mail,
  MailCheck,
  Receipt,
  type LucideIcon,
} from 'lucide-react';
import { Aurora } from '@/components/Aurora';
import { Reveal } from '@/components/Reveal';
import { inputClass } from '@/lib/formStyles';
import { navigate, redirect } from '@/lib/router';
import { CONTACT_SUPPORT_PATH } from '@/lib/contact';
import { getPortalBackend } from '@/lib/portal/backend';
import { useAuthState } from '@/lib/portal/useAuthState';
import { EMAIL_PATTERN, passwordMeetsRules, safeNextPath } from '@/lib/portal/password';
import type { AuthErrorCode, PortalBackend } from '@/lib/portal/types';
import { PasswordInput } from '@/pages/portal/PasswordInput';
import { CenteredSpinner, PreviewBanner, Unavailable } from '@/pages/portal/notices';

type View = 'login' | 'signup' | 'forgot' | 'link-sent' | 'check-email' | 'reset-sent';

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: FolderKanban, title: 'Projects & milestones', body: 'Current phase, progress and what is due next.' },
  { icon: FileText, title: 'Shared files', body: 'Download deliverables and documents.' },
  { icon: Receipt, title: 'Invoices', body: 'See what is open, overdue or paid.' },
  { icon: LifeBuoy, title: 'Support requests', body: 'Raise a request and follow its status.' },
];

function initialView(): View {
  const params = new URLSearchParams(window.location.search);
  if (window.location.pathname.startsWith('/signup') || params.get('view') === 'signup') return 'signup';
  if (params.get('view') === 'forgot') return 'forgot';
  return 'login';
}

export function LoginPage() {
  const backend = useMemo(() => getPortalBackend(), []);
  const { auth } = useAuthState(backend);
  const next = useMemo(() => safeNextPath(new URLSearchParams(window.location.search).get('next')), []);

  // Already signed in (or just signed in): continue to the portal.
  useEffect(() => {
    if (auth.status === 'signed-in') redirect(next);
  }, [auth.status, next]);

  if (auth.status === 'unavailable' || !backend) return <Unavailable />;

  return (
    <>
      {backend.mode === 'preview' && <PreviewBanner />}
      {auth.status === 'signed-out' ? (
        <AuthLayout>
          <AuthCard backend={backend} />
        </AuthLayout>
      ) : (
        <CenteredSpinner label={auth.status === 'signed-in' ? 'Opening your portal…' : 'Checking your session…'} />
      )}
    </>
  );
}

/* ───────────────────────────────── Layout ───────────────────────────────── */

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <Aurora />
      <div className="pointer-events-none absolute inset-0 grid-bg mask-fade-b opacity-60" />
      <div className="container-edge relative py-14 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <Reveal>
              <span className="pill">
                <Lock className="h-3 w-3 text-accent" />
                Client portal
              </span>
            </Reveal>
            <Reveal delay={1}>
              <h1 className="mt-7 h-display text-4xl leading-[1.06] sm:text-5xl text-balance">
                Your projects, files and invoices, <span className="text-gradient">in one place.</span>
              </h1>
            </Reveal>
            <Reveal delay={2}>
              <p className="mt-6 max-w-xl lead text-pretty">
                Log in to follow your projects, download deliverables, check invoices and raise support requests.
              </p>
            </Reveal>
            <Reveal delay={3}>
              <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FEATURES.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-3 rounded-2xl border border-line bg-paper-card/70 p-4 backdrop-blur">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-accent ring-1 ring-inset ring-blue-100">
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
            <Reveal delay={1}>{children}</Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────── Card ────────────────────────────────── */

function AuthCard({ backend }: { backend: PortalBackend }) {
  const [view, setView] = useState<View>(initialView);
  // Shared so a typed email carries across tabs and views.
  const [email, setEmail] = useState('');

  const tabs = view === 'login' || view === 'signup';

  return (
    <div className="rounded-3xl border border-line bg-paper-card p-6 shadow-[0_30px_80px_-50px_rgba(23,23,23,0.35)] sm:p-10">
      {tabs && (
        <div role="tablist" aria-label="Log in or create an account" className="mb-8 grid grid-cols-2 gap-1 rounded-full bg-ink/[0.04] p-1">
          {(
            [
              ['login', 'Log in'],
              ['signup', 'Create account'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                view === id ? 'bg-paper-card text-ink shadow-[0_2px_8px_-2px_rgba(23,23,23,0.2)]' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {view === 'login' && <LoginForm backend={backend} email={email} setEmail={setEmail} setView={setView} />}
      {view === 'signup' && <SignupForm backend={backend} email={email} setEmail={setEmail} setView={setView} />}
      {view === 'forgot' && <ForgotForm backend={backend} email={email} setEmail={setEmail} setView={setView} />}

      {view === 'link-sent' && (
        <Status icon={MailCheck} title="Check your inbox" onBack={() => setView('login')}>
          {backend.mode === 'preview'
            ? 'Preview mode: logging you in…'
            : `If ${email} has an account, a secure sign-in link is on its way. Open it on this device to continue.`}
        </Status>
      )}
      {view === 'check-email' && (
        <Status
          icon={MailCheck}
          title="Confirm your email"
          onBack={() => setView('login')}
          extra={<ResendConfirmation backend={backend} email={email} />}
        >
          We sent a confirmation link to {email}. Click it to activate your account and you&apos;ll be logged in.
        </Status>
      )}
      {view === 'reset-sent' && (
        <Status icon={MailCheck} title="Check your inbox" onBack={() => setView('login')}>
          If {email} has an account, we&apos;ve sent a link to choose a new password. It works once and expires after a
          short time.
        </Status>
      )}

      {tabs && (
        <p className="mt-8 border-t border-line pt-6 text-xs leading-relaxed text-ink-muted">
          Having trouble?{' '}
          <button type="button" onClick={() => navigate(CONTACT_SUPPORT_PATH)} className="font-medium text-ink hover:text-accent">
            Contact &amp; Support
          </button>
        </p>
      )}
    </div>
  );
}

type FormProps = {
  backend: PortalBackend;
  email: string;
  setEmail: (v: string) => void;
  setView: (v: View) => void;
};

function Label({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-ink">{children}</span>
      {aside}
    </span>
  );
}

function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-2 flex animate-fade-up items-start gap-1.5 text-xs text-red-600">
      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-600" />
      <span>{children}</span>
    </p>
  );
}

function SubmitButton({ busy, busyLabel, children }: { busy: boolean; busyLabel: string; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70">
      {busy ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/* ───────────────────────────────── Log in ───────────────────────────────── */

function LoginForm({ backend, email, setEmail, setView }: FormProps) {
  const passwordId = useId();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'password' | 'link' | null>(null);
  const [error, setError] = useState<{ message: string; code: AuthErrorCode } | null>(null);
  const [field, setField] = useState<'email' | 'password' | null>(null);

  function check(needPassword: boolean): boolean {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setField('email');
      setError({ message: 'Please enter a valid email address.', code: 'unknown' });
      return false;
    }
    if (needPassword && !password) {
      setField('password');
      setError({ message: 'Please enter your password.', code: 'unknown' });
      return false;
    }
    setField(null);
    setError(null);
    return true;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!check(true)) return;
    setBusy('password');
    try {
      const res = await backend.signInWithPassword(email.trim(), password);
      // On success the session listener moves the page on to the portal.
      if (!res.ok) {
        setError({ message: res.message, code: res.code });
        setBusy(null);
      }
    } catch {
      setError({ message: 'Something went wrong. Please check your connection and try again.', code: 'unknown' });
      setBusy(null);
    }
  }

  async function sendLink() {
    if (!check(false)) return;
    setBusy('link');
    try {
      const res = await backend.requestSignInLink(email.trim());
      if (res.ok) setView('link-sent');
      else setError({ message: res.message, code: res.code });
    } catch {
      setError({ message: 'Something went wrong. Please check your connection and try again.', code: 'unknown' });
    } finally {
      setBusy(null);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h2 className="h-section text-2xl">Welcome back</h2>
      <p className="mt-2 text-sm text-ink-muted">Log in to your client portal.</p>

      <div className="mt-8 space-y-5">
        <label className="block">
          <Label>Email</Label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="jane@company.com"
            className={`mt-2 ${inputClass(field === 'email')}`}
          />
        </label>
        {/* Not wrapped in <label>: it would forward clicks to the "Forgot password?" button. */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={passwordId} className="text-sm font-medium text-ink">
              Password
            </label>
            <button
              type="button"
              onClick={() => setView('forgot')}
              className="text-xs font-medium text-ink-muted transition-colors hover:text-accent"
            >
              Forgot password?
            </button>
          </div>
          <div className="mt-2">
            <PasswordInput
              id={passwordId}
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              invalid={field === 'password' || error?.code === 'invalid_credentials'}
            />
          </div>
        </div>
      </div>

      {error && <ErrorText>{error.message}</ErrorText>}
      {error?.code === 'email_not_confirmed' && <ResendConfirmation backend={backend} email={email.trim()} />}

      <div className="mt-6">
        <SubmitButton busy={busy === 'password'} busyLabel="Logging in…">
          Log in
        </SubmitButton>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button type="button" onClick={sendLink} disabled={busy !== null} className="btn-secondary w-full disabled:opacity-60">
        {busy === 'link' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        Email me a sign-in link instead
      </button>
    </form>
  );
}

/* ───────────────────────────── Create account ───────────────────────────── */

function SignupForm({ backend, email, setEmail, setView }: FormProps) {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e: typeof errors = {};
    if (!fullName.trim()) e.name = 'Please enter your name.';
    if (!EMAIL_PATTERN.test(email.trim())) e.email = 'Please enter a valid email address.';
    if (!passwordMeetsRules(password)) e.password = 'Your password needs to meet all the requirements below.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setBusy(true);
    try {
      const res = await backend.signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        company: company.trim() || null,
      });
      if (!res.ok) {
        setErrors({ form: res.message });
        setBusy(false);
      } else if (res.needsConfirmation) {
        setView('check-email');
      }
      // Otherwise the account is signed in and the session listener opens the portal.
    } catch {
      setErrors({ form: 'Something went wrong. Please check your connection and try again.' });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h2 className="h-section text-2xl">Create your account</h2>
      <p className="mt-2 text-sm text-ink-muted">
        Once we connect it to your company, you&apos;ll see your projects, files and invoices here.
      </p>

      <div className="mt-8 space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="block">
            <Label>Full name</Label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              placeholder="Jane Doe"
              className={`mt-2 ${inputClass(!!errors.name)}`}
            />
            {errors.name && <ErrorText>{errors.name}</ErrorText>}
          </label>
          <label className="block">
            <Label aside={<span className="text-2xs uppercase tracking-wider text-ink-faint">Optional</span>}>Company</Label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              autoComplete="organization"
              placeholder="Company Inc."
              className={`mt-2 ${inputClass(false)}`}
            />
          </label>
        </div>
        <label className="block">
          <Label>Work email</Label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="jane@company.com"
            className={`mt-2 ${inputClass(!!errors.email)}`}
          />
          {errors.email && <ErrorText>{errors.email}</ErrorText>}
        </label>
        <label className="block">
          <Label>Password</Label>
          <div className="mt-2">
            <PasswordInput
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder="Create a password"
              invalid={!!errors.password}
              showRules
            />
          </div>
          {errors.password && <ErrorText>{errors.password}</ErrorText>}
        </label>
      </div>

      {errors.form && <ErrorText>{errors.form}</ErrorText>}

      <div className="mt-6">
        <SubmitButton busy={busy} busyLabel="Creating account…">
          Create account
        </SubmitButton>
      </div>
    </form>
  );
}

/* ──────────────────────────── Forgot password ──────────────────────────── */

function ForgotForm({ backend, email, setEmail, setView }: FormProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await backend.requestPasswordReset(email.trim());
      if (res.ok) setView('reset-sent');
      else setError(res.message);
    } catch {
      setError('Something went wrong. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <BackButton onClick={() => setView('login')} />
      <h2 className="mt-6 h-section text-2xl">Reset your password</h2>
      <p className="mt-2 text-sm text-ink-muted">
        Enter your account&apos;s email and we&apos;ll send you a link to choose a new password.
      </p>
      <label className="mt-8 block">
        <Label>Email</Label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="jane@company.com"
          className={`mt-2 ${inputClass(!!error)}`}
        />
      </label>
      {error && <ErrorText>{error}</ErrorText>}
      <div className="mt-6">
        <SubmitButton busy={busy} busyLabel="Sending link…">
          Send reset link
        </SubmitButton>
      </div>
    </form>
  );
}

/* ──────────────────────────────── Helpers ──────────────────────────────── */

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="touch-target group inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
      Back to log in
    </button>
  );
}

function Status({
  icon: Icon,
  title,
  children,
  onBack,
  extra,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  onBack: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="text-center">
      <span className="mx-auto flex h-14 w-14 animate-pop-in items-center justify-center rounded-full bg-gradient-to-br from-accent via-accent-violet to-accent-cyan text-white">
        <Icon className="h-6 w-6" />
      </span>
      <h2 className="mt-6 h-section text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-muted">{children}</p>
      {extra}
      <div className="mt-8">
        <BackButton onClick={onBack} />
      </div>
    </div>
  );
}

function ResendConfirmation({ backend, email }: { backend: PortalBackend; email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function resend() {
    setState('sending');
    try {
      const res = await backend.resendConfirmation(email);
      if (res.ok) setState('sent');
      else {
        setMessage(res.message);
        setState('error');
      }
    } catch {
      setMessage('Could not resend right now. Please try again shortly.');
      setState('error');
    }
  }

  if (state === 'sent') return <p className="mt-4 text-xs text-emerald-600">Confirmation email sent again.</p>;
  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={resend}
        disabled={state === 'sending'}
        className="text-xs font-medium text-accent transition-colors hover:text-accent-violet disabled:opacity-60"
      >
        {state === 'sending' ? 'Sending…' : 'Resend confirmation email'}
      </button>
      {state === 'error' && <p className="mt-1 text-xs text-red-600">{message}</p>}
    </div>
  );
}
