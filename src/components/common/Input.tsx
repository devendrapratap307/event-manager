import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, id, className = '', ...rest },
  ref
) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-soft)]">
        {label}
      </label>
      <input
        id={inputId}
        ref={ref}
        className={`rounded-sm border bg-[var(--color-paper-raised)] px-3 py-2.5 text-sm text-[var(--color-ink)]
          placeholder:text-[var(--color-ink-faint)] transition-colors
          ${error ? 'border-[var(--color-seal)]' : 'border-[var(--color-line)] focus:border-[var(--color-ink)]'}
          ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...rest}
      />
      {error && (
        <span id={`${inputId}-error`} className="text-xs text-[var(--color-seal)]">
          {error}
        </span>
      )}
    </div>
  );
});
