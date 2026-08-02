import type { Invitation, InvitationDirection } from '../../types';
import { InvitationCard } from './InvitationCard';

interface InvitationListProps {
  invitations: Invitation[];
  direction: InvitationDirection;
  onRespond?: (id: string, status: 'accepted' | 'declined') => void;
  respondingId?: string | null;
}

export function InvitationList({ invitations, direction, onRespond, respondingId }: InvitationListProps) {
  if (invitations.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-[var(--color-line)] px-6 py-14 text-center">
        <p className="font-display text-base text-[var(--color-ink-soft)]">
          {direction === 'sent' ? 'No invitations sent yet' : 'Your inbox is empty'}
        </p>
        <p className="mt-1 text-sm text-[var(--color-ink-faint)]">
          {direction === 'sent'
            ? 'Invite someone to an event to see it here.'
            : 'Invitations someone sends you will show up here.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {invitations.map((inv) => (
        <InvitationCard
          key={inv.id}
          invitation={inv}
          direction={direction}
          onRespond={onRespond}
          isResponding={respondingId === inv.id}
        />
      ))}
    </div>
  );
}
