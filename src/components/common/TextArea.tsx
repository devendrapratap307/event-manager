import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, error, id, className = '', ...rest },
  ref
) {
  const areaId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={areaId} className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-soft)]">
        {label}
      </label>
      <textarea
        id={areaId}
        ref={ref}
        rows={3}
        className={`resize-none rounded-sm border bg-[var(--color-paper-raised)] px-3 py-2.5 text-sm text-[var(--color-ink)]
          placeholder:text-[var(--color-ink-faint)] transition-colors
          ${error ? 'border-[var(--color-seal)]' : 'border-[var(--color-line)] focus:border-[var(--color-ink)]'}
          ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${areaId}-error` : undefined}
        {...rest}
      />
      {error && (
        <span id={`${areaId}-error`} className="text-xs text-[var(--color-seal)]">
          {error}
        </span>
      )}
    </div>
  );
});
