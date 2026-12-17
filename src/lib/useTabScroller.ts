import { useEffect, useRef } from 'react';

/**
 * For a horizontally scrolling row of tabs (phones and tablets):
 * - keeps the active tab scrolled into view, so the current section is never hidden off-screen;
 * - sets data-fade-start / data-fade-end on the row while more tabs are hidden on that side,
 *   which the `.tab-scroller` CSS turns into an edge fade that hints "swipe for more".
 *
 * Attach the returned ref to the scrolling element and mark the active tab with data-active.
 */
export function useTabScroller<T extends HTMLElement>(activeKey: string) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const update = () => {
      const max = row.scrollWidth - row.clientWidth;
      row.toggleAttribute('data-fade-start', row.scrollLeft > 4);
      row.toggleAttribute('data-fade-end', row.scrollLeft < max - 4);
    };
    update();
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      row.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const row = ref.current;
    const tab = row?.querySelector<HTMLElement>('[data-active]');
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.offsetLeft;
    const right = left + tab.offsetWidth;
    const pad = 24;
    // Scroll the row only (not the page), and only when the tab is partly hidden.
    if (left < row.scrollLeft + pad) {
      row.scrollTo({ left: Math.max(0, left - pad), behavior: 'smooth' });
    } else if (right > row.scrollLeft + row.clientWidth - pad) {
      row.scrollTo({ left: right - row.clientWidth + pad, behavior: 'smooth' });
    }
  }, [activeKey]);

  return ref;
}
