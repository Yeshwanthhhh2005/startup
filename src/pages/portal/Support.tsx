import { useCallback, useState } from 'react';
import { Check, ChevronDown, Inbox, LoaderCircle, Send } from 'lucide-react';
import { usePortal } from '@/lib/portal/auth';
import { useAsync } from '@/lib/portal/useAsync';
import { relativeTime } from '@/lib/portal/format';
import { supportStatus } from '@/lib/portal/status';
import type { NewSupportRequest, SupportRequest } from '@/lib/portal/types';
import { MIN_SUPPORT_MESSAGE, SUPPORT_TOPICS } from '@/lib/support';
import { RESPONSE_TIME } from '@/lib/contact';
import { Field, Select } from '@/components/FormFields';
import { inputClass } from '@/lib/formStyles';
import { Badge, Empty, ErrorNotice, Loading, Panel } from '@/pages/portal/ui';

type Draft = { topic: string; projectId: string; subject: string; message: string };
type DraftErrors = Partial<Record<keyof Draft, string>>;
const EMPTY: Draft = { topic: '', projectId: '', subject: '', message: '' };
const GENERAL = 'Not about a specific project';

export function Support() {
  const { backend } = usePortal();
  const load = useCallback(() => Promise.all([backend.listSupportRequests(), backend.listProjects()]), [backend]);
  const { data, error, loading, reload, setData } = useAsync(load);

  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  const projects = data?.[1] ?? [];
  const projectName = new Map(projects.map((p) => [p.id, p.name]));

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): DraftErrors {
    const e: DraftErrors = {};
    if (!draft.topic) e.topic = 'Please choose a topic.';
    if (!draft.subject.trim()) e.subject = 'Please add a short subject.';
    if (!draft.message.trim()) e.message = 'Please describe your question.';
    else if (draft.message.trim().length < MIN_SUPPORT_MESSAGE) e.message = 'A few more details would help us answer.';
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const input: NewSupportRequest = {
      topic: draft.topic,
      subject: draft.subject.trim(),
      message: draft.message.trim(),
      project_id: draft.projectId || null,
    };
    setSending(true);
    setSendError(null);
    try {
      const created = await backend.createSupportRequest(input);
      setData((prev) => [[created, ...(prev?.[0] ?? [])], prev?.[1] ?? []]);
      setDraft(EMPTY);
      setSentId(created.id);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Could not send your request.');
    } finally {
      setSending(false);
    }
  }

  const msgLen = draft.message.trim().length;
  const projectOptions = projects.map((p) => ({ value: p.id, label: p.name }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* New request */}
      <div className="lg:col-span-2">
        <Panel title="New support request">
          <form onSubmit={onSubmit} noValidate className="space-y-6 p-6">
            {sentId && (
              <p className="flex animate-fade-up items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-100">
                <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
                Request sent. We&apos;ll reply within {RESPONSE_TIME}, and you can follow it here.
              </p>
            )}

            <Field as="div" label="Topic" required error={errors.topic}>
              <div className="flex flex-wrap gap-2">
                {SUPPORT_TOPICS.map(({ label, icon: Icon }) => {
                  const active = draft.topic === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => update('topic', label)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all duration-300 touch:py-2.5 ${
                        active
                          ? 'border-transparent bg-ink text-paper'
                          : 'border-line-strong bg-paper text-ink-soft hover:border-ink hover:text-ink'
                      }`}
                    >
                      {active ? <Check className="h-3 w-3" strokeWidth={2.5} /> : <Icon className="h-3 w-3 text-ink-faint" />}
                      {label}
                    </button>
                  );
                })}
              </div>
            </Field>

            {projects.length > 0 && (
              <Field label="Project" optional>
                <Select
                  value={draft.projectId}
                  onChange={(id) => update('projectId', id)}
                  placeholder={GENERAL}
                  options={projectOptions}
                />
              </Field>
            )}

            <Field label="Subject" required error={errors.subject}>
              <input
                type="text"
                value={draft.subject}
                maxLength={200}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="A short summary"
                className={inputClass(!!errors.subject)}
              />
            </Field>

            <Field
              label="Details"
              required
              error={errors.message}
              hint={
                <span className={msgLen >= MIN_SUPPORT_MESSAGE ? 'text-emerald-600' : 'text-ink-faint'}>
                  {msgLen >= MIN_SUPPORT_MESSAGE ? '✓ Looks good' : `${msgLen}/${MIN_SUPPORT_MESSAGE} min`}
                </span>
              }
            >
              <textarea
                value={draft.message}
                maxLength={5000}
                onChange={(e) => update('message', e.target.value)}
                placeholder="What do you need help with? Include anything that helps us reproduce or understand it."
                rows={5}
                className={`${inputClass(!!errors.message)} resize-none`}
              />
            </Field>

            {sendError && <p className="text-sm text-rose-600">{sendError}</p>}

            <button type="submit" disabled={sending} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70">
              {sending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  Send request
                  <Send className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </Panel>
      </div>

      {/* History */}
      <div className="lg:col-span-3">
        <Panel
          title="Your requests"
          action={data && <span className="text-xs text-ink-muted">{data[0].length} total</span>}
        >
          {loading && !data ? (
            <Loading label="Loading requests…" />
          ) : error && !data ? (
            <ErrorNotice message={error} onRetry={reload} />
          ) : !data || data[0].length === 0 ? (
            <Empty icon={Inbox} title="No requests yet">
              Requests you send will appear here with their status.
            </Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data[0].map((r) => (
                <RequestRow
                  key={r.id}
                  request={r}
                  project={r.project_id ? projectName.get(r.project_id) : undefined}
                  highlight={r.id === sentId}
                />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function RequestRow({ request: r, project, highlight }: { request: SupportRequest; project?: string; highlight: boolean }) {
  const s = supportStatus(r.status);
  return (
    <li className={highlight ? 'animate-fade-up bg-blue-50/40' : ''}>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-paper [&::-webkit-details-marker]:hidden">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">{r.subject}</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {r.topic}
              {project ? ` · ${project}` : ''} · {relativeTime(r.created_at)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Badge tone={s.tone}>{s.label}</Badge>
            <ChevronDown className="h-4 w-4 text-ink-faint transition-transform duration-300 group-open:rotate-180" />
          </div>
        </summary>
        <p className="whitespace-pre-wrap px-6 pb-5 text-sm leading-relaxed text-ink-soft">{r.message}</p>
      </details>
    </li>
  );
}
