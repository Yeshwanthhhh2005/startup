import { HUES, type Hue } from '@/lib/hues';

type Item = { label: string; hue: Hue };

/** Infinite, seamless ticker. Pauses on hover. */
export function Marquee({ items, reverse = false }: { items: Item[]; reverse?: boolean }) {
  const loop = [...items, ...items];
  return (
    <div className="mask-fade-edges overflow-hidden">
      <div
        className="pause-on-hover flex w-max animate-marquee"
        style={reverse ? { animationDirection: 'reverse' } : undefined}
      >
        {loop.map((item, i) => (
          <div
            key={i}
            aria-hidden={i >= items.length}
            className="group flex shrink-0 items-center gap-3 px-6"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${HUES[item.hue].dot} transition-transform duration-300 group-hover:scale-150`} />
            <span className="whitespace-nowrap font-display text-lg font-medium tracking-tightish text-ink-muted transition-colors duration-300 group-hover:text-ink sm:text-xl">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
