import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-sm border border-[var(--color-line)] bg-[var(--color-paper-raised)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
