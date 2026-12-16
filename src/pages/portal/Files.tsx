import { useCallback, useState } from 'react';
import { Download, FileText, FolderOpen, LoaderCircle } from 'lucide-react';
import { usePortal } from '@/lib/portal/auth';
import { useAsync } from '@/lib/portal/useAsync';
import { formatBytes, formatDate } from '@/lib/portal/format';
import type { PortalFile } from '@/lib/portal/types';
import { Empty, ErrorNotice, Loading, Panel } from '@/pages/portal/ui';

export function Files() {
  const { backend } = usePortal();
  const load = useCallback(() => Promise.all([backend.listFiles(), backend.listProjects()]), [backend]);
  const { data, error, loading, reload } = useAsync(load);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function download(file: PortalFile) {
    setBusyId(file.id);
    setDownloadError(null);
    try {
      const url = await backend.getDownloadUrl(file.storage_path, file.name);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setDownloadError(e instanceof Error ? e.message : 'Could not download that file.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading && !data) return <Loading label="Loading files…" />;
  if (error && !data) return <ErrorNotice message={error} onRetry={reload} />;
  if (!data) return null;

  const [files, projects] = data;
  const projectName = new Map(projects.map((p) => [p.id, p.name]));

  return (
    <Panel title="Shared files" action={<span className="text-xs text-ink-muted">{files.length} files</span>}>
      {downloadError && (
        <p className="border-b border-line bg-rose-50 px-6 py-3 text-sm text-rose-700">{downloadError}</p>
      )}
      {files.length === 0 ? (
        <Empty icon={FolderOpen} title="No files shared yet">
          Deliverables and documents we share with you will appear here.
        </Empty>
      ) : (
        <ul className="divide-y divide-line">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-4 px-6 py-4 sm:flex-nowrap">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-accent ring-1 ring-inset ring-blue-100">
                <FileText className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{f.name}</p>
                <p className="truncate text-xs text-ink-muted">
                  {(f.project_id && projectName.get(f.project_id)) || 'General'} · {formatBytes(f.size_bytes)} · Shared{' '}
                  {formatDate(f.uploaded_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => download(f)}
                disabled={busyId === f.id}
                className="btn-secondary px-4 py-2 text-xs disabled:opacity-60"
              >
                {busyId === f.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Download
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
