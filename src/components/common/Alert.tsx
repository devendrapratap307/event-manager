interface AlertProps {
  message: string;
  variant?: 'error' | 'info';
}

export function Alert({ message, variant = 'error' }: AlertProps) {
  const isError = variant === 'error';
  return (
    <div
      role="alert"
      className={`rounded-sm border px-3 py-2.5 text-sm ${
        isError
          ? 'border-[var(--color-seal)]/30 bg-[var(--color-seal)]/5 text-[var(--color-seal-dark)]'
          : 'border-[var(--color-slate)]/30 bg-[var(--color-slate)]/5 text-[var(--color-slate)]'
      }`}
    >
      {message}
    </div>
  );
}
