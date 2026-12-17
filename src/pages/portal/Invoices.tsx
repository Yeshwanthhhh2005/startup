import { useCallback, useState } from 'react';
import { ArrowUpRight, Download, LoaderCircle, Receipt } from 'lucide-react';
import { usePortal } from '@/lib/portal/auth';
import { useAsync } from '@/lib/portal/useAsync';
import { dueLabel, formatDate, formatMoney, formatTotals } from '@/lib/portal/format';
import { invoiceStatus } from '@/lib/portal/status';
import type { Invoice } from '@/lib/portal/types';
import { navigate } from '@/lib/router';
import { Badge, DueText, Empty, ErrorNotice, Loading, Panel, StatTile } from '@/pages/portal/ui';

export function Invoices() {
  const { backend } = usePortal();
  const load = useCallback(() => Promise.all([backend.listInvoices(), backend.listProjects()]), [backend]);
  const { data, error, loading, reload } = useAsync(load);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function downloadPdf(inv: Invoice) {
    if (!inv.pdf_path) return;
    setBusyId(inv.id);
    setDownloadError(null);
    try {
      const url = await backend.getDownloadUrl(inv.pdf_path, `${inv.number}.pdf`);
      // A download link (not window.open) so popup blockers don't interfere after the await.
      const a = document.createElement('a');
      a.href = url;
      a.download = `${inv.number}.pdf`;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setDownloadError(e instanceof Error ? e.message : 'Could not open that invoice.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading && !data) return <Loading label="Loading invoices…" />;
  if (error && !data) return <ErrorNotice message={error} onRetry={reload} />;
  if (!data) return null;

  const [invoices, projects] = data;
  const projectName = new Map(projects.map((p) => [p.id, p.name]));
  const outstanding = invoices.filter((i) => invoiceStatus(i).outstanding);
  const overdue = outstanding.filter((i) => invoiceStatus(i).label === 'Overdue');
  const paid = invoices.filter((i) => i.status === 'paid');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          icon={Receipt}
          label="Outstanding"
          value={formatTotals(outstanding)}
          hint={`${outstanding.length} open invoice${outstanding.length === 1 ? '' : 's'}`}
          accent="bg-amber-50 text-amber-600 ring-amber-100"
        />
        <StatTile
          icon={Receipt}
          label="Overdue"
          value={overdue.length}
          hint={overdue.length ? formatTotals(overdue) : 'Nothing overdue'}
          accent="bg-rose-50 text-rose-600 ring-rose-100"
        />
        <StatTile
          icon={Receipt}
          label="Paid"
          value={formatTotals(paid)}
          hint={`${paid.length} invoice${paid.length === 1 ? '' : 's'}`}
          accent="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
      </div>

      <Panel
        title="Invoices"
        action={
          <button
            type="button"
            onClick={() => navigate('/portal/support')}
            className="touch-target group inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-accent"
          >
            Question about an invoice?
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        }
      >
        {downloadError && (
          <p className="border-b border-line bg-rose-50 px-6 py-3 text-sm text-rose-700">{downloadError}</p>
        )}
        {invoices.length === 0 ? (
          <Empty icon={Receipt} title="No invoices yet" />
        ) : (
          <>
            {/* Column headings (desktop) */}
            <div className="hidden grid-cols-12 gap-4 border-b border-line px-6 py-3 font-mono text-2xs tracking-wider text-ink-faint md:grid">
              <span className="col-span-3">INVOICE</span>
              <span className="col-span-2">ISSUED</span>
              <span className="col-span-3">DUE</span>
              <span className="col-span-2 text-right">AMOUNT</span>
              <span className="col-span-2 text-right">STATUS</span>
            </div>
            <ul className="divide-y divide-line">
              {invoices.map((inv) => {
                const s = invoiceStatus(inv);
                const due = dueLabel(inv.due_on);
                return (
                  <li key={inv.id} className="grid grid-cols-2 items-center gap-x-4 gap-y-2 px-6 py-4 md:grid-cols-12">
                    <div className="min-w-0 md:col-span-3">
                      <p className="flex items-center gap-2 text-sm font-medium text-ink">
                        {inv.number}
                        {inv.pdf_path && (
                          <button
                            type="button"
                            onClick={() => downloadPdf(inv)}
                            disabled={busyId === inv.id}
                            aria-label={`Download ${inv.number} as PDF`}
                            className="text-ink-faint transition-colors hover:text-accent"
                          >
                            {busyId === inv.id ? (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Download className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {(inv.project_id && projectName.get(inv.project_id)) || 'General'}
                      </p>
                    </div>
                    <p className="text-right text-sm font-medium tabular-nums text-ink md:hidden">
                      {formatMoney(inv.amount_cents, inv.currency)}
                    </p>
                    <p className="text-sm text-ink-soft md:col-span-2">
                      <span className="text-ink-muted md:hidden">Issued </span>
                      {formatDate(inv.issued_on)}
                    </p>
                    <div className="text-right md:col-span-3 md:text-left">
                      {s.outstanding ? <DueText {...due} /> : <span className="text-sm text-ink-soft">{formatDate(inv.due_on)}</span>}
                    </div>
                    <p className="hidden text-right text-sm font-medium tabular-nums text-ink md:col-span-2 md:block">
                      {formatMoney(inv.amount_cents, inv.currency)}
                    </p>
                    <div className="col-span-2 flex md:col-span-2 md:justify-end">
                      <Badge tone={s.tone}>{s.label}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Panel>
    </div>
  );
}
