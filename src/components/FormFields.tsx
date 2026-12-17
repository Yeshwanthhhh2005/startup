/** Shared form primitives used by the project inquiry and support forms. */
import { inputClass } from '@/lib/formStyles';

export function Field({
  label,
  required,
  optional,
  error,
  hint,
  as = 'label',
  children,
}: {
  as?: 'label' | 'div';
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  const Tag = as;
  return (
    <Tag className="block">
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium text-ink">
          {label}
          {required && <span className="text-accent-violet">*</span>}
          {optional && <span className="text-2xs uppercase tracking-wider text-ink-faint">Optional</span>}
        </span>
        {hint && <span className="font-mono text-2xs">{hint}</span>}
      </span>
      <div className="mt-3">{children}</div>
      {error && (
        <p className="mt-2 flex animate-fade-up items-center gap-1.5 text-xs text-red-600">
          <span className="h-1 w-1 rounded-full bg-red-600" />
          {error}
        </p>
      )}
    </Tag>
  );
}

/**
 * Spam trap. Hidden from people (off-screen, skipped by keyboard and screen readers, no autofill);
 * bots that fill in every field reveal themselves, and the API quietly discards their submission.
 */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
      <label>
        Website
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

/** Shown above the submit button when sending fails. */
export function FormError({ message }: { message: string }) {
  return (
    <div role="alert" className="animate-fade-up rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  );
}

export function Select({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  /** Plain strings, or { value, label } when the stored value differs from what is shown. */
  options: (string | { value: string; label: string })[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass(false)} appearance-none pr-10 ${value ? 'text-ink' : 'text-ink-faint'}`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value} className="text-ink">
              {opt.label}
            </option>
          );
        })}
      </select>
      <svg
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
        viewBox="0 0 16 16"
        fill="none"
      >
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
