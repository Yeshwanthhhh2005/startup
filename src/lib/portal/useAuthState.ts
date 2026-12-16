import { useCallback, useEffect, useState } from 'react';
import type { AuthState } from '@/lib/portal/auth';
import type { PortalBackend } from '@/lib/portal/types';
import { setSessionHint } from '@/lib/portal/sessionHint';

/** Tracks the current session for any auth-aware page and keeps the header hint in sync. */
export function useAuthState(backend: PortalBackend | null) {
  const [auth, setAuth] = useState<AuthState>(() => (backend ? { status: 'loading' } : { status: 'unavailable' }));

  const refresh = useCallback(async () => {
    if (!backend) return;
    try {
      const user = await backend.getUser();
      setAuth(user ? { status: 'signed-in', user } : { status: 'signed-out' });
      setSessionHint(Boolean(user));
    } catch {
      setAuth({ status: 'signed-out' });
      setSessionHint(false);
    }
  }, [backend]);

  useEffect(() => {
    if (!backend) {
      setSessionHint(false);
      return;
    }
    void refresh();
    return backend.onAuthChange(() => void refresh());
  }, [backend, refresh]);

  return { auth, refresh };
}
