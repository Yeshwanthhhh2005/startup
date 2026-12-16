import { type SVGProps } from 'react';

/** Abstract logo mark: a refined geometric monogram, easy to replace. */
export function LogoMark({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="0.5" y="0.5" width="27" height="27" rx="7" stroke="currentColor" strokeOpacity="0.18" />
      <path d="M8 8 L8 20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 8 L20 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 14 L16 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      <circle cx="20" cy="20" r="2.4" fill="#7c3aed" opacity="0.18" />
      <circle cx="20" cy="20" r="1.6" fill="#1d4ed8" />
    </svg>
  );
}

/** Wordmark placeholder, intentionally replaceable. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`whitespace-nowrap font-display text-[15px] font-semibold tracking-tightish text-ink ${className}`}>
      STUDIO <span className="font-normal text-accent-violet/60">/</span> TECHNOLOGY
    </span>
  );
}
