import { APPROACH_PHASES } from '@/lib/content';
import { daysUntil, type Tone } from '@/lib/portal/format';
import type { Invoice, ProjectStatus, SupportStatus } from '@/lib/portal/types';

export function projectStatus(status: ProjectStatus): { label: string; tone: Tone } {
  switch (status) {
    case 'active':
      return { label: 'Active', tone: 'info' };
    case 'on_hold':
      return { label: 'On hold', tone: 'warning' };
    case 'completed':
      return { label: 'Completed', tone: 'success' };
  }
}

/** Open invoices past their due date are shown as overdue even if not yet marked so. */
export function invoiceStatus(inv: Invoice): { label: string; tone: Tone; outstanding: boolean } {
  const overdue = inv.status === 'overdue' || (inv.status === 'open' && inv.due_on != null && daysUntil(inv.due_on) < 0);
  if (overdue) return { label: 'Overdue', tone: 'danger', outstanding: true };
  switch (inv.status) {
    case 'paid':
      return { label: 'Paid', tone: 'success', outstanding: false };
    case 'void':
      return { label: 'Void', tone: 'neutral', outstanding: false };
    default:
      return { label: 'Open', tone: 'info', outstanding: true };
  }
}

export function supportStatus(status: SupportStatus): { label: string; tone: Tone } {
  switch (status) {
    case 'open':
      return { label: 'Open', tone: 'info' };
    case 'in_progress':
      return { label: 'In progress', tone: 'warning' };
    case 'resolved':
      return { label: 'Resolved', tone: 'success' };
  }
}

/** Position of a project's phase in the published 9-phase lifecycle (1-based), if it matches. */
export function phaseIndex(phase: string): number | null {
  const i = APPROACH_PHASES.findIndex((p) => p.title.toLowerCase() === phase.trim().toLowerCase());
  return i === -1 ? null : i + 1;
}

export const PHASE_COUNT = APPROACH_PHASES.length;
