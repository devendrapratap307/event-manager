import { v4 as uuid } from 'uuid';
import type { CreateInvitationPayload, Invitation } from '../types';
import type { IInvitationService } from './interfaces';
import { mockDb } from './mockDb';
import { ApiRequestError, withLatency } from './network';
import { validators, firstError } from '../utils/validators';

class MockInvitationService implements IInvitationService {
  async list(userId: string): Promise<Invitation[]> {
    const invitations = mockDb
      .listInvitationsForUser(userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return withLatency(invitations, 250);
  }

  async send(fromUserId: string, payload: CreateInvitationPayload): Promise<Invitation> {
    const error = firstError([
      [validators.isEmail(payload.receiverEmail), 'Enter a valid recipient email.'],
      [validators.isNotEmpty(payload.eventTitle), 'Event title is required.'],
      [validators.isNotEmpty(payload.message), 'Add a short message for the invite.'],
      [validators.isNotEmpty(payload.eventDate), 'Pick a date and time for the event.'],
    ]);
    if (error) throw new ApiRequestError(error, 422);

    const sender = mockDb.findUserById(fromUserId);
    if (!sender) throw new ApiRequestError('Sender not found.', 404);

    const receiver = mockDb.findUserByEmail(payload.receiverEmail);
    if (!receiver) {
      throw new ApiRequestError('No user found with that email address.', 404);
    }
    if (receiver.id === fromUserId) {
      throw new ApiRequestError('You cannot send an invitation to yourself.', 422);
    }

    const invitation: Invitation = {
      id: uuid(),
      eventTitle: payload.eventTitle,
      message: payload.message,
      eventDate: payload.eventDate,
      location: payload.location,
      status: 'pending',
      senderId: sender.id,
      senderName: sender.name,
      receiverId: receiver.id,
      receiverName: receiver.name,
      createdAt: new Date().toISOString(),
    };

    mockDb.createInvitation(invitation);
    return withLatency(invitation, 350);
  }

  async respond(invitationId: string, status: 'accepted' | 'declined'): Promise<Invitation> {
    const updated = mockDb.updateInvitationStatus(invitationId, status);
    if (!updated) throw new ApiRequestError('Invitation not found.', 404);
    return withLatency(updated, 250);
  }
}

export const invitationService = new MockInvitationService();
