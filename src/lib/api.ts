import { CONTACT_EMAIL } from '@/lib/contact';

/**
 * Client for the Python API (backend/). In production it is served from the same
 * domain under /api; in development Vite forwards /api to the local server (vite.config.ts).
 */

export type SubmitResult =
  | { ok: true; id: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export type ProjectInquiryInput = {
  fullName: string;
  email: string;
  company: string;
  country: string;
  service: string;
  budget: string;
  timeline: string;
  description: string;
};

export type SupportMessageInput = { name: string; email: string; topic: string; message: string };

const FALLBACK = `We couldn't send your message just now. Please email us at ${CONTACT_EMAIL} instead.`;

async function post(path: string, body: Record<string, string>): Promise<SubmitResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; id?: string; message?: string; fieldErrors?: Record<string, string> }
      | null;
    if (res.ok && data?.ok && data.id) return { ok: true, id: data.id };
    return { ok: false, message: data?.message || FALLBACK, fieldErrors: data?.fieldErrors };
  } catch {
    return { ok: false, message: FALLBACK };
  } finally {
    window.clearTimeout(timer);
  }
}

/** `website` is the hidden honeypot field: always empty for people. */
export function submitProjectInquiry(input: ProjectInquiryInput, website: string): Promise<SubmitResult> {
  return post('/api/inquiries', { ...input, email: input.email.trim(), website });
}

export function submitSupportMessage(input: SupportMessageInput, website: string): Promise<SubmitResult> {
  return post('/api/support-messages', { ...input, email: input.email.trim(), website });
}
