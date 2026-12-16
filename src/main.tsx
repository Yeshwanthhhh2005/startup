import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AUTH_LINK_TYPE_KEY } from '@/lib/portal/sessionHint';
import './index.css';

// Supabase email links (sign-in, sign-up confirmation, invite, password reset)
// can land on any page, e.g. the Site URL. Route them to a page that loads
// Supabase and completes the sign-in:
//   invite / recovery → /reset-password (set a password)
//   everything else   → /portal
{
  const { pathname, search, hash } = window.location;
  const isAuthRedirect = /(?:access_token|error_description)=/.test(hash) || /[?&]code=/.test(search);
  if (isAuthRedirect) {
    const type = /[#&]type=([a-z_]+)/.exec(hash)?.[1] ?? null;
    if (type) window.sessionStorage.setItem(AUTH_LINK_TYPE_KEY, type);
    const target = type === 'invite' || type === 'recovery' ? '/reset-password' : '/portal';
    const onAuthPage = pathname.startsWith('/portal') || pathname === '/reset-password' || pathname === '/login';
    if (!onAuthPage || (target === '/reset-password' && pathname !== target)) {
      window.history.replaceState(null, '', `${target}${search}${hash}`);
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
