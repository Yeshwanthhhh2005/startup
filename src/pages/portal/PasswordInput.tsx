import { useId, useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import { inputClass } from '@/lib/formStyles';
import { PASSWORD_RULES } from '@/lib/portal/password';

export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  invalid = false,
  placeholder = 'Your password',
  showRules = false,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  invalid?: boolean;
  placeholder?: string;
  /** Show a live checklist of the password rules (for new passwords). */
  showRules?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const rulesId = useId();

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-describedby={showRules ? rulesId : undefined}
          className={`${inputClass(invalid)} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 touch:right-1 touch:h-10 touch:w-10 items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-ink/[0.04] hover:text-ink"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {showRules && (
        <ul id={rulesId} className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(value);
            return (
              <li
                key={rule.label}
                className={`flex items-center gap-1.5 text-xs transition-colors ${met ? 'text-emerald-600' : 'text-ink-faint'}`}
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                    met ? 'bg-emerald-500 text-white' : 'border border-line-strong'
                  }`}
                >
                  {met && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                {rule.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
