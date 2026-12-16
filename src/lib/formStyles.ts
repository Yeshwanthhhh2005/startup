/** Tailwind classes shared by text inputs, selects and textareas in site forms. */
export function inputClass(invalid: boolean): string {
  return `w-full rounded-xl border bg-paper px-4 py-3 text-[15px] text-ink placeholder:text-ink-faint transition-all duration-300 hover:border-ink/40 focus:border-accent focus:bg-paper-card focus:shadow-[0_0_0_4px_rgba(29,78,216,0.1)] ${
    invalid ? 'border-red-400 shadow-[0_0_0_4px_rgba(248,113,113,0.12)]' : 'border-line-strong'
  }`;
}
