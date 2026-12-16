import { type ReactNode, useEffect } from 'react';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { useRoute } from '@/lib/router';

export function PageLayout({ children }: { children: ReactNode }) {
  const [route] = useRoute();

  useEffect(() => {
    document.title = titleFor(route.name);
  }, [route]);

  // One delegated listener drives every .spotlight card's cursor glow.
  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return;
    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const el = target?.closest?.('.spotlight') as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Nav />
      <main className="flex-1 pt-16 lg:pt-[72px]">
        <div key={route.name} className="animate-fade-in">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function titleFor(name: string): string {
  const base = 'Studio / Technology';
  switch (name) {
    case 'home':
      return `${base} | Engineering what's next`;
    case 'services':
      return `Services | ${base}`;
    case 'solutions':
      return `Solutions | ${base}`;
    case 'approach':
      return `Our Approach | ${base}`;
    case 'about':
      return `About | ${base}`;
    case 'start-project':
      return `Start a Project | ${base}`;
    case 'contact-support':
      return `Contact & Support | ${base}`;
    case 'portal':
      return `Client Portal | ${base}`;
    case 'login':
      return `Log in | ${base}`;
    case 'reset-password':
      return `Set password | ${base}`;
    default:
      return base;
  }
}
