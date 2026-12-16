import { useEffect, useState, useCallback } from 'react';
import type { PortalSection } from '@/lib/portal/types';

export type Route =
  | { name: 'home'; anchor?: string }
  | { name: 'services' }
  | { name: 'solutions' }
  | { name: 'approach' }
  | { name: 'about' }
  | { name: 'start-project' }
  | { name: 'contact-support' }
  | { name: 'portal'; section: PortalSection }
  | { name: 'login' }
  | { name: 'reset-password' };

export const ROUTES: Record<string, Route> = {
  '/': { name: 'home' },
  '/services': { name: 'services' },
  '/solutions': { name: 'solutions' },
  '/approach': { name: 'approach' },
  '/about': { name: 'about' },
  '/start-project': { name: 'start-project' },
  '/contact-support': { name: 'contact-support' },
  '/portal': { name: 'portal', section: 'overview' },
  '/portal/projects': { name: 'portal', section: 'projects' },
  '/portal/files': { name: 'portal', section: 'files' },
  '/portal/invoices': { name: 'portal', section: 'invoices' },
  '/portal/support': { name: 'portal', section: 'support' },
  '/login': { name: 'login' },
  '/signup': { name: 'login' }, // same page, opens on "Create account"
  '/reset-password': { name: 'reset-password' },
  // No "/contact" route: that address is intentionally blocked and falls back to Home.
};

/** Home is the landing page: "/" and any unknown path resolve to it. */
export function pathToRoute(path: string): Route {
  let clean = path.split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1); // "/services/" → "/services"
  return ROUTES[clean] ?? { name: 'home' };
}

export function routeToPath(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'services':
      return '/services';
    case 'solutions':
      return '/solutions';
    case 'approach':
      return '/approach';
    case 'about':
      return '/about';
    case 'start-project':
      return '/start-project';
    case 'contact-support':
      return '/contact-support';
    case 'portal':
      return route.section === 'overview' ? '/portal' : `/portal/${route.section}`;
    case 'login':
      return '/login';
    case 'reset-password':
      return '/reset-password';
  }
}

export function navigate(path: string) {
  if (window.location.pathname === path.split('#')[0] && path.includes('#')) {
    const id = path.split('#')[1];
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.history.replaceState({}, '', path);
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (path.includes('#')) {
    // The new page renders asynchronously, so retry for a few frames until the target exists.
    const id = path.split('#')[1];
    let tries = 0;
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 20) requestAnimationFrame(attempt);
    };
    requestAnimationFrame(attempt);
  }
}

/** Replaces the current history entry (no back-button stop), e.g. for auth redirects. */
export function redirect(path: string) {
  window.history.replaceState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useRoute(): [Route, (path: string) => void] {
  const [route, setRoute] = useState<Route>(() => pathToRoute(window.location.pathname));

  useEffect(() => {
    const onChange = () => setRoute(pathToRoute(window.location.pathname));
    window.addEventListener('popstate', onChange);
    return () => window.removeEventListener('popstate', onChange);
  }, []);

  const go = useCallback((path: string) => navigate(path), []);
  return [route, go];
}
