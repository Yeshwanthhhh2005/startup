/**
 * Slow-drifting colour fields behind a section. Pure CSS radial gradients
 * (no filter: blur) so it stays cheap to composite.
 */
export function Aurora({
  variant = 'light',
  className = '',
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const s = variant === 'dark' ? '-strong' : '';
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className={`blob blob-blue${s} -left-[10%] -top-[30%] h-[42rem] w-[42rem] animate-drift`} />
      <div
        className={`blob blob-violet${s} -right-[12%] top-[0%] h-[38rem] w-[38rem] animate-drift`}
        style={{ animationDelay: '-7s' }}
      />
      <div
        className={`blob blob-cyan${s} -bottom-[40%] left-[30%] h-[36rem] w-[36rem] animate-drift`}
        style={{ animationDelay: '-14s' }}
      />
    </div>
  );
}
