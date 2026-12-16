import { type ReactNode } from 'react';
import { Reveal } from '@/components/Reveal';

type SectionHeadingProps = {
  eyebrow?: string;
  index?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
};

export function SectionHeading({
  eyebrow,
  index,
  title,
  description,
  align = 'left',
  tone = 'light',
  className = '',
}: SectionHeadingProps) {
  const dark = tone === 'dark';
  return (
    <div
      className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl'} ${className}`}
    >
      {(eyebrow || index) && (
        <Reveal className={`mb-5 flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
          <span className="h-px w-8 bg-gradient-to-r from-accent via-accent-violet to-accent-cyan" />
          {index && <span className={`num-tag ${dark ? 'text-white/40' : ''}`}>{index}</span>}
          {eyebrow && <span className={`eyebrow ${dark ? 'text-white/50' : ''}`}>{eyebrow}</span>}
        </Reveal>
      )}
      <Reveal delay={1}>
        <h2
          className={`h-section text-3xl sm:text-4xl lg:text-[2.75rem] text-balance ${dark ? 'text-paper' : ''}`}
        >
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={2}>
          <p
            className={`mt-5 lead text-pretty ${align === 'center' ? 'mx-auto' : ''} ${dark ? 'text-white/60' : ''}`}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
