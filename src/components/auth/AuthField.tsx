import React, { useId, useState } from 'react';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string;
  icon?: LucideIcon;
  error?: string | null;
  hint?: React.ReactNode;
  labelAction?: React.ReactNode;
}

const INPUT_BASE =
  'h-12 w-full rounded-2xl border bg-white/80 text-[14px] text-[#172033] outline-none transition-all placeholder:text-[#64748b] ' +
  'border-[#172033]/12 focus:border-[#1d4ed8] focus:ring-4 focus:ring-[#1d4ed8]/15 ' +
  'dark:border-white/12 dark:bg-slate-900/60 dark:text-[#e7ecf5] dark:placeholder:text-[#8494ac] ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

export const AuthField: React.FC<AuthFieldProps> = ({
  label,
  icon: Icon,
  error,
  hint,
  labelAction,
  type = 'text',
  id,
  ...rest
}) => {
  const reactId = useId();
  const inputId = id || reactId;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && revealed ? 'text' : type;
  const hasError = Boolean(error);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#475569] dark:text-[#9aa7bd]"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        {Icon && (
          <Icon
            className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
              hasError ? 'text-rose-500' : 'text-[#64748b]'
            }`}
          />
        )}

        <input
          id={inputId}
          type={inputType}
          aria-invalid={hasError || undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`${INPUT_BASE} ${Icon ? 'pl-10' : 'pl-4'} ${isPassword ? 'pr-11' : 'pr-4'} ${
            hasError ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/15' : ''
          }`}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#64748b] transition hover:bg-[#172033]/5 hover:text-[#172033] dark:hover:bg-white/10 dark:hover:text-[#e7ecf5]"
            aria-label={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-[11.5px] font-medium text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[11.5px] text-[#64748b] dark:text-[#8494ac]">{hint}</p>
      )}
    </div>
  );
};
