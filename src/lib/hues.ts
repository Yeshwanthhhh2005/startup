import type { CSSProperties } from 'react';

/**
 * Per-item colour accents. Each hue is a small, coherent set of Tailwind
 * classes (written out in full so Tailwind's scanner picks them up) plus an
 * "r g b" triplet consumed by the .spotlight glow via the --glow variable.
 */
export type Hue = 'blue' | 'violet' | 'cyan' | 'amber' | 'emerald' | 'rose';

export type HueTokens = {
  rgb: string;
  tile: string;
  tileHover: string;
  text: string;
  dot: string;
  bar: string;
  softBg: string;
  darkTile: string;
};

export const HUES: Record<Hue, HueTokens> = {
  blue: {
    rgb: '37 99 235',
    tile: 'bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100',
    tileHover: 'group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600',
    text: 'text-blue-600',
    dot: 'bg-blue-500',
    bar: 'from-blue-500 to-indigo-500',
    softBg: 'bg-blue-50/60',
    darkTile: 'bg-blue-500/10 text-blue-300 ring-1 ring-inset ring-blue-400/20',
  },
  violet: {
    rgb: '124 58 237',
    tile: 'bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100',
    tileHover: 'group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-600',
    text: 'text-violet-600',
    dot: 'bg-violet-500',
    bar: 'from-violet-500 to-fuchsia-500',
    softBg: 'bg-violet-50/60',
    darkTile: 'bg-violet-500/10 text-violet-300 ring-1 ring-inset ring-violet-400/20',
  },
  cyan: {
    rgb: '8 145 178',
    tile: 'bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-100',
    tileHover: 'group-hover:bg-cyan-600 group-hover:text-white group-hover:ring-cyan-600',
    text: 'text-cyan-700',
    dot: 'bg-cyan-500',
    bar: 'from-cyan-500 to-sky-500',
    softBg: 'bg-cyan-50/60',
    darkTile: 'bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20',
  },
  amber: {
    rgb: '217 119 6',
    tile: 'bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100',
    tileHover: 'group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500',
    text: 'text-amber-600',
    dot: 'bg-amber-500',
    bar: 'from-amber-500 to-orange-500',
    softBg: 'bg-amber-50/60',
    darkTile: 'bg-amber-500/10 text-amber-300 ring-1 ring-inset ring-amber-400/20',
  },
  emerald: {
    rgb: '5 150 105',
    tile: 'bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100',
    tileHover: 'group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600',
    text: 'text-emerald-600',
    dot: 'bg-emerald-500',
    bar: 'from-emerald-500 to-teal-500',
    softBg: 'bg-emerald-50/60',
    darkTile: 'bg-emerald-500/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20',
  },
  rose: {
    rgb: '225 29 72',
    tile: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100',
    tileHover: 'group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600',
    text: 'text-rose-600',
    dot: 'bg-rose-500',
    bar: 'from-rose-500 to-pink-500',
    softBg: 'bg-rose-50/60',
    darkTile: 'bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-400/20',
  },
};

/** Inline style that feeds a hue into .spotlight */
export function glowStyle(hue: Hue): CSSProperties {
  return { ['--glow' as string]: HUES[hue].rgb } as CSSProperties;
}
