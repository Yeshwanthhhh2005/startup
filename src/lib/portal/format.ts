/** Display helpers for portal dates, money and sizes. */

/** Parses 'YYYY-MM-DD' as a local calendar date (not UTC midnight); other strings as ISO timestamps. */
export function parseDate(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function formatDate(value: string | null | undefined): string {
  return value ? dateFmt.format(parseDate(value)) : 'Not set';
}

/** Whole days from today to the given date (negative when in the past). */
export function daysUntil(value: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseDate(value);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export function dueLabel(value: string | null): { text: string; tone: Tone } {
  if (!value) return { text: 'No due date', tone: 'neutral' };
  const d = daysUntil(value);
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, tone: 'danger' };
  if (d === 0) return { text: 'Due today', tone: 'warning' };
  if (d <= 7) return { text: `Due in ${d} day${d === 1 ? '' : 's'}`, tone: 'warning' };
  return { text: `Due ${formatDate(value)}`, tone: 'neutral' };
}

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function relativeTime(value: string): string {
  const diffSec = (parseDate(value).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diffSec);
  if (abs < 60) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86_400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 86_400 * 30) return rtf.format(Math.round(diffSec / 86_400), 'day');
  return formatDate(value);
}

export function formatMoney(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

/** Sums amounts per currency, e.g. "$27,700.00" or "$1,000.00 + €500.00". */
export function formatTotals(items: { amount_cents: number; currency: string }[]): string {
  if (items.length === 0) return formatMoney(0, 'USD');
  const totals = new Map<string, number>();
  items.forEach((i) => totals.set(i.currency, (totals.get(i.currency) ?? 0) + i.amount_cents));
  return [...totals].map(([cur, cents]) => formatMoney(cents, cur)).join(' + ');
}

export function formatBytes(bytes: number | null): string {
  if (bytes == null) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[i]}`;
}
