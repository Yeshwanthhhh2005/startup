import { useEffect, useState } from 'react';

/**
 * A lightweight "is someone signed in?" hint for the header, so it can show
 * "Log in" or "My portal" without loading Supabase on every page. It is only a
 * display hint: the portal always re-checks the real session and corrects it.
 */
const KEY = 'portal-signed-in';
const EVENT = 'portal-session-change';

/** Set by main.tsx when an email link arrives, e.g. 'invite' or 'recovery'. */
export const AUTH_LINK_TYPE_KEY = 'portal-auth-link-type';

export function readSessionHint(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setSessionHint(signedIn: boolean) {
  if (readSessionHint() === signedIn) return;
  try {
    if (signedIn) window.localStorage.setItem(KEY, '1');
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable (e.g. private mode): the header just shows "Log in".
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useSessionHint(): boolean {
  const [signedIn, setSignedIn] = useState(readSessionHint);
  useEffect(() => {
    const sync = () => setSignedIn(readSessionHint());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync); // other tabs
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return signedIn;
}
