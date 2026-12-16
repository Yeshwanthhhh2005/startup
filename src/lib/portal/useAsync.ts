import { useCallback, useEffect, useState } from 'react';

type AsyncState<T> = { data: T | undefined; error: string | null; loading: boolean };

/** Runs `load` on mount (and on `reload()`), ignoring results from stale runs. */
export function useAsync<T>(load: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ data: undefined, error: null, loading: true });
  const [run, setRun] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    load()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setState((s) => ({ ...s, error: e instanceof Error ? e.message : 'Something went wrong.', loading: false }));
        }
      });
    return () => {
      cancelled = true;
    };
    // `load` is expected to be stable (wrap it in useCallback); `run` triggers reloads.
  }, [load, run]);

  const reload = useCallback(() => setRun((n) => n + 1), []);
  /** Replace the loaded data locally, e.g. after creating a record. */
  const setData = useCallback((update: (prev: T | undefined) => T) => {
    setState((s) => ({ ...s, data: update(s.data) }));
  }, []);

  return { ...state, reload, setData };
}
