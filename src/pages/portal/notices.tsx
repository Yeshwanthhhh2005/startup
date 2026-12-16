import { type ReactNode } from 'react';
import { ArrowUpRight, Lock, type LucideIcon } from 'lucide-react';
import { Aurora } from '@/components/Aurora';
import { navigate } from '@/lib/router';
import { CONTACT_SUPPORT_PATH } from '@/lib/contact';

export function Notice({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <Aurora />
      <div className="container-narrow relative flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-accent ring-1 ring-inset ring-blue-100">
          <Icon className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <h1 className="mt-6 h-section text-3xl text-balance">{title}</h1>
        <div className="mt-4 max-w-md body-soft">{children}</div>
      </div>
    </section>
  );
}

/** Shown on the live site until Supabase is configured. */
export function Unavailable() {
  return (
    <Notice icon={Lock} title="The client portal is being set up">
      <p>Logging in will be available here soon. In the meantime, we&apos;re happy to help directly.</p>
      <button type="button" onClick={() => navigate(CONTACT_SUPPORT_PATH)} className="btn-primary mt-8">
        Contact &amp; Support
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </Notice>
  );
}

export function PreviewBanner() {
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <p className="container-edge py-2.5 text-center text-xs text-amber-800">
        <strong className="font-semibold">Preview mode, on your computer only:</strong> sample data and simulated
        login (any email and password works). Add your Supabase keys to connect the real portal (see PORTAL_SETUP.md).
      </p>
    </div>
  );
}

export function CenteredSpinner({ label }: { label: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-ink-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      {label}
    </div>
  );
}
