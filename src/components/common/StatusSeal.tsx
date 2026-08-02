import type { InvitationStatus } from '../../types';

const STATUS_CONFIG: Record<InvitationStatus, { label: string; color: string; dark: string }> = {
  pending: { label: 'Pending', color: 'var(--color-gold)', dark: 'var(--color-gold-dark)' },
  accepted: { label: 'Accepted', color: 'var(--color-moss)', dark: 'var(--color-moss-dark)' },
  declined: { label: 'Declined', color: 'var(--color-seal)', dark: 'var(--color-seal-dark)' },
};

export function StatusSeal({ status }: { status: InvitationStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-white"
      style={{ backgroundColor: config.color, boxShadow: `inset 0 -2px 0 ${config.dark}` }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white/80" aria-hidden="true" />
      {config.label}
    </span>
  );
}
