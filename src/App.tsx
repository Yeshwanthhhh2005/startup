import { lazy, Suspense } from 'react';
import { LoaderCircle } from 'lucide-react';
import { PageLayout } from '@/components/PageLayout';
import { useRoute, type Route } from '@/lib/router';
import { HomePage } from '@/pages/HomePage';
import { ServicesPage } from '@/pages/ServicesPage';
import { SolutionsPage } from '@/pages/SolutionsPage';
import { ApproachPage } from '@/pages/ApproachPage';
import { AboutPage } from '@/pages/AboutPage';
import { StartProjectPage } from '@/pages/StartProjectPage';
import { ContactSupportPage } from '@/pages/ContactSupportPage';

// The client portal, login pages and the Supabase client load only when visited.
const PortalPage = lazy(() => import('@/pages/portal/PortalPage').then((m) => ({ default: m.PortalPage })));
const LoginPage = lazy(() => import('@/pages/portal/LoginPage').then((m) => ({ default: m.LoginPage })));
const ResetPasswordPage = lazy(() =>
  import('@/pages/portal/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);

function PortalFallback({ label }: { label: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-ink-muted">
      <LoaderCircle className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

export default function App() {
  const [route] = useRoute();

  return (
    <PageLayout>
      {renderRoute(route)}
    </PageLayout>
  );
}

function renderRoute(route: Route) {
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'services':
      return <ServicesPage />;
    case 'solutions':
      return <SolutionsPage />;
    case 'approach':
      return <ApproachPage />;
    case 'about':
      return <AboutPage />;
    case 'start-project':
      return <StartProjectPage />;
    case 'contact-support':
      return <ContactSupportPage />;
    case 'portal':
      return (
        <Suspense fallback={<PortalFallback label="Loading client portal…" />}>
          <PortalPage section={route.section} />
        </Suspense>
      );
    case 'login':
      return (
        <Suspense fallback={<PortalFallback label="Loading…" />}>
          <LoginPage />
        </Suspense>
      );
    case 'reset-password':
      return (
        <Suspense fallback={<PortalFallback label="Loading…" />}>
          <ResetPasswordPage />
        </Suspense>
      );
    default:
      return <HomePage />;
  }
}
