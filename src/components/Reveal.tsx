import { type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: 1 | 2 | 3 | 4 | 5;
  as?: 'div' | 'section' | 'li' | 'span' | 'header' | 'footer';
  threshold?: number;
};

const delayClass: Record<number, string> = {
  1: 'reveal-delay-1',
  2: 'reveal-delay-2',
  3: 'reveal-delay-3',
  4: 'reveal-delay-4',
  5: 'reveal-delay-5',
};

export function Reveal({ children, className = '', delay, as = 'div', threshold }: RevealProps) {
  const { ref, visible } = useReveal<HTMLDivElement>({ threshold });
  const Tag = as as 'div';
  return (
    <Tag
      ref={ref as never}
      className={`reveal ${visible ? 'is-visible' : ''} ${delay ? delayClass[delay] : ''} ${className}`}
    >
      {children}
    </Tag>
  );
}
