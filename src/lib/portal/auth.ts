import { createContext, useContext } from 'react';
import type { PortalBackend, PortalUser } from '@/lib/portal/types';

export type AuthState =
  | { status: 'loading' }
  | { status: 'unavailable' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: PortalUser };

type PortalContextValue = {
  backend: PortalBackend;
  user: PortalUser;
  signOut: () => Promise<void>;
};

/** Provided by PortalPage once a client is signed in. */
export const PortalContext = createContext<PortalContextValue | null>(null);

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside the signed-in client portal.');
  return ctx;
}
