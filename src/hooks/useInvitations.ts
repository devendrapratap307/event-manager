import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CreateInvitationPayload, Invitation } from '../types';
import { invitationService } from '../api/invitationService';
import { useAuth } from './useAuth';

interface UseInvitationsResult {
  sent: Invitation[];
  received: Invitation[];
  isLoading: boolean;
  error: string | null;
  sendInvitation: (payload: CreateInvitationPayload) => Promise<void>;
  respondToInvitation: (id: string, status: 'accepted' | 'declined') => Promise<void>;
  refresh: () => Promise<void>;
}

export function useInvitations(): UseInvitationsResult {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const list = await invitationService.list(user.id);
      setInvitations(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load invitations.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const sendInvitation = useCallback(
    async (payload: CreateInvitationPayload) => {
      if (!user) return;
      const created = await invitationService.send(user.id, payload);
      setInvitations((prev) => [created, ...prev]);
    },
    [user]
  );

  const respondToInvitation = useCallback(async (id: string, status: 'accepted' | 'declined') => {
    const updated = await invitationService.respond(id, status);
    setInvitations((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)));
  }, []);

  const sent = useMemo(() => invitations.filter((i) => i.senderId === user?.id), [invitations, user]);
  const received = useMemo(() => invitations.filter((i) => i.receiverId === user?.id), [invitations, user]);

  return { sent, received, isLoading, error, sendInvitation, respondToInvitation, refresh };
}
