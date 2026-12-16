import { useCallback } from 'react';
import { Check, FolderKanban } from 'lucide-react';
import { usePortal } from '@/lib/portal/auth';
import { useAsync } from '@/lib/portal/useAsync';
import { dueLabel, formatDate } from '@/lib/portal/format';
import { PHASE_COUNT, phaseIndex, projectStatus } from '@/lib/portal/status';
import type { Project } from '@/lib/portal/types';
import { Badge, DueText, Empty, ErrorNotice, Loading, Panel } from '@/pages/portal/ui';

export function Projects() {
  const { backend } = usePortal();
  const load = useCallback(() => backend.listProjects(), [backend]);
  const { data, error, loading, reload } = useAsync(load);

  if (loading && !data) return <Loading label="Loading projects…" />;
  if (error && !data) return <ErrorNotice message={error} onRetry={reload} />;
  if (!data || data.length === 0) {
    return (
      <Panel>
        <Empty icon={FolderKanban} title="No projects yet">
          Your projects will appear here once work is scheduled.
        </Empty>
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      {data.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  const status = projectStatus(p.status);
  const phase = phaseIndex(p.phase);
  const done = p.milestones.filter((m) => m.completed_at).length;

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-paper-card">
      <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-5">
        {/* Summary */}
        <div className="lg:col-span-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={status.tone}>{status.label}</Badge>
            {p.service && <span className="chip">{p.service}</span>}
          </div>
          <h2 className="mt-4 h-section text-2xl">{p.name}</h2>
          {p.summary && <p className="mt-2 body-soft">{p.summary}</p>}

          {/* Lifecycle phase */}
          <div className="mt-6">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm text-ink-muted">
                {phase ? `Phase ${String(phase).padStart(2, '0')} of ${String(PHASE_COUNT).padStart(2, '0')}` : 'Current phase'}
              </p>
              <p className="text-sm font-medium text-ink">{p.phase}</p>
            </div>
            {phase && (
              <div className="mt-2 flex gap-1" aria-hidden>
                {Array.from({ length: PHASE_COUNT }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      i < phase ? 'bg-gradient-to-r from-accent to-accent-violet' : 'bg-line'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <p className="text-sm text-ink-muted">Progress</p>
              <p className="text-sm font-medium tabular-nums text-ink">{p.progress}%</p>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-valuenow={p.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${p.name} progress`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent via-accent-violet to-accent-cyan transition-[width] duration-700"
                style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
              />
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-ink-muted">Started</dt>
              <dd className="mt-0.5 text-ink">{formatDate(p.started_on)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Target</dt>
              <dd className="mt-0.5 text-ink">{formatDate(p.target_date)}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Milestones</dt>
              <dd className="mt-0.5 text-ink">
                {done} of {p.milestones.length} done
              </dd>
            </div>
          </dl>
        </div>

        {/* Milestones */}
        <div className="lg:col-span-2">
          <p className="eyebrow">Milestones</p>
          {p.milestones.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">No milestones planned yet.</p>
          ) : (
            <ol className="relative mt-4 space-y-4">
              <span className="absolute bottom-2 left-[11px] top-2 w-px bg-line" />
              {p.milestones.map((m) => {
                const complete = Boolean(m.completed_at);
                const due = dueLabel(m.due_date);
                return (
                  <li key={m.id} className="relative flex gap-3">
                    <span
                      className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        complete
                          ? 'bg-gradient-to-br from-accent to-accent-violet text-white'
                          : 'border border-line-strong bg-paper-card'
                      }`}
                    >
                      {complete && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm ${complete ? 'text-ink-muted line-through decoration-ink/20' : 'font-medium text-ink'}`}>
                        {m.title}
                      </p>
                      {complete ? (
                        <span className="text-xs text-ink-faint">Completed {formatDate(m.completed_at)}</span>
                      ) : (
                        <DueText {...due} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </article>
  );
}
