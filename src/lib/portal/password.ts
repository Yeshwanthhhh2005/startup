/** Password rules for new passwords (sign-up and reset). Mirror them in Supabase's auth settings. */
export const PASSWORD_RULES: { label: string; test: (pw: string) => boolean }[] = [
  { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { label: 'A letter', test: (pw) => /[a-z]/i.test(pw) },
  { label: 'A number', test: (pw) => /\d/.test(pw) },
];

export function passwordMeetsRules(pw: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(pw));
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow redirects back into the portal, never to arbitrary URLs. */
export function safeNextPath(raw: string | null): string {
  return raw && /^\/portal(\/[a-z-]*)?$/.test(raw) ? raw : '/portal';
}
