import { useCallback } from 'react';
import { ArrowUpRight, CalendarClock, FolderKanban, LifeBuoy, Receipt } from 'lucide-react';
import { usePortal } from '@/lib/portal/auth';
import { useAsync } from '@/lib/portal/useAsync';
import { dueLabel, formatMoney, formatTotals, parseDate, relativeTime } from '@/lib/portal/format';
import { invoiceStatus, supportStatus } from '@/lib/portal/status';
import { navigate } from '@/lib/router';
import { Badge, DueText, Empty, ErrorNotice, Loading, Panel, StatTile } from '@/pages/portal/ui';

function ViewAll({ path, label = 'View all' }: { path: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => navigate(path)}
      className="touch-target group inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-accent"
    >
      {label}
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </button>
  );
}

export function Overview() {
  const { backend } = usePortal();
  const load = useCallback(
    () =>
      Promise.all([backend.listProjects(), backend.listInvoices(), backend.listSupportRequests(), backend.listFiles()]),
    [backend]
  );
  const { data, error, loading, reload } = useAsync(load);

  if (loading && !data) return <Loading label="Loading your overview…" />;
  if (error && !data) return <ErrorNotice message={error} onRetry={reload} />;
  if (!data) return null;

  const [projects, invoices, requests, files] = data;
  const projectName = new Map(projects.map((p) => [p.id, p.name]));

  const active = projects.filter((p) => p.status === 'active');
  const outstanding = invoices.filter((i) => invoiceStatus(i).outstanding);
  const openRequests = requests.filter((r) => r.status !== 'resolved');
  const upcoming = projects
    .flatMap((p) => p.milestones.filter((m) => !m.completed_at).map((m) => ({ ...m, project: p.name })))
    .sort((a, b) => {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return parseDate(a.due_date).getTime() - parseDate(b.due_date).getTime();
    });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          icon={FolderKanban}
          label="Active projects"
          value={active.length}
          hint={`${projects.length} in total`}
          accent="bg-blue-50 text-blue-600 ring-blue-100"
        />
        <StatTile
          icon={CalendarClock}
          label="Upcoming milestones"
          value={upcoming.length}
          hint={upcoming[0] ? `Next: ${upcoming[0].title}` : 'Nothing scheduled'}
          accent="bg-violet-50 text-violet-600 ring-violet-100"
        />
        <StatTile
          icon={Receipt}
          label="Outstanding"
          value={formatTotals(outstanding)}
          hint={`${outstanding.length} invoice${outstanding.length === 1 ? '' : 's'}`}
          accent="bg-amber-50 text-amber-600 ring-amber-100"
        />
        <StatTile
          icon={LifeBuoy}
          label="Open requests"
          value={openRequests.length}
          hint={`${files.length} shared file${files.length === 1 ? '' : 's'}`}
          accent="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Panel title="Next milestones" action={<ViewAll path="/portal/projects" />} className="lg:col-span-3">
          {upcoming.length === 0 ? (
            <Empty icon={CalendarClock} title="No upcoming milestones">
              New milestones appear here as your projects are planned.
            </Empty>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.slice(0, 6).map((m) => {
                const due = dueLabel(m.due_date);
                return (
                  <li key={m.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium text-ink">{m.title}</p>
                      <p className="truncate text-xs text-ink-muted">{m.project}</p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap">
                      <DueText {...due} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel title="Outstanding invoices" action={<ViewAll path="/portal/invoices" />}>
            {outstanding.length === 0 ? (
              <Empty icon={Receipt} title="You're all paid up" />
            ) : (
              <ul className="divide-y divide-line">
                {outstanding.slice(0, 4).map((inv) => {
                  const s = invoiceStatus(inv);
                  return (
                    <li key={inv.id} className="flex items-center justify-between gap-3 px-6 py-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{inv.number}</p>
                        <p className="truncate text-xs text-ink-muted">
                          {(inv.project_id && projectName.get(inv.project_id)) || 'General'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium tabular-nums text-ink">
                          {formatMoney(inv.amount_cents, inv.currency)}
                        </span>
                        <Badge tone={s.tone}>{s.label}</Badge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Recent support requests" action={<ViewAll path="/portal/support" />}>
            {requests.length === 0 ? (
              <Empty icon={LifeBuoy} title="No support requests yet" />
            ) : (
              <ul className="divide-y divide-line">
                {requests.slice(0, 3).map((r) => {
                  const s = supportStatus(r.status);
                  return (
                    <li key={r.id} className="flex items-center justify-between gap-3 px-6 py-4">
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-medium text-ink">{r.subject}</p>
                        <p className="text-xs text-ink-muted">{relativeTime(r.created_at)}</p>
                      </div>
                      <Badge tone={s.tone}>{s.label}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
