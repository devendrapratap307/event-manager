import type { Invitation, InvitationDirection } from '../../types';
import { Card } from '../common/Card';
import { StatusSeal } from '../common/StatusSeal';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { dateFmt } from '../../utils/date';
import { colorFromSeed } from '../../utils/color';

interface InvitationCardProps {
  invitation: Invitation;
  direction: InvitationDirection;
  onRespond?: (id: string, status: 'accepted' | 'declined') => void;
  isResponding?: boolean;
}

export function InvitationCard({ invitation, direction, onRespond, isResponding }: InvitationCardProps) {
  const counterpartName = direction === 'sent' ? invitation.receiverName : invitation.senderName;
  const counterpartLabel = direction === 'sent' ? 'To' : 'From';

  return (
    <Card className="ticket-edge flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Avatar name={counterpartName} color={colorFromSeed(counterpartName)} />
          <div>
            <p className="font-display text-base font-medium text-[var(--color-ink)]">{invitation.eventTitle}</p>
            <p className="text-xs text-[var(--color-ink-faint)]">
              {counterpartLabel} <span className="font-medium text-[var(--color-ink-soft)]">{counterpartName}</span>
            </p>
          </div>
        </div>
        <StatusSeal status={invitation.status} />
      </div>

      <p className="text-sm text-[var(--color-ink-soft)]">{invitation.message}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[var(--color-ink-faint)]">
        <span>{dateFmt.dateTime(invitation.eventDate)}</span>
        {invitation.location && <span>{invitation.location}</span>}
      </div>

      {direction === 'received' && invitation.status === 'pending' && onRespond && (
        <div className="mt-1 flex gap-2 border-t border-[var(--color-line)] pt-3">
          <Button
            variant="secondary"
            className="flex-1"
            disabled={isResponding}
            onClick={() => onRespond(invitation.id, 'accepted')}
          >
            Accept
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            disabled={isResponding}
            onClick={() => onRespond(invitation.id, 'declined')}
          >
            Decline
          </Button>
        </div>
      )}
    </Card>
  );
}
