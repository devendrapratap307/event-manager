/**
 * Domain types for the Event Manager application.
 * These mirror the shape the future Go/Fiber/GORM backend will return,
 * so the frontend contract stays stable when the real API replaces the mock.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string; // deterministic accent color, derived from id
  bio?: string;
  location?: string;
  createdAt: string; // ISO date
}

/** Payload used at signup; password never leaves the form once submitted. */
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string; // JWT (signed, dummy secret in mock mode)
  refreshToken: string;
  user: User;
  expiresAt: string; // ISO date
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface Invitation {
  id: string;
  eventTitle: string;
  message: string;
  eventDate: string; // ISO date-time of the event itself
  location?: string;
  status: InvitationStatus;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  createdAt: string; // ISO date the invitation was sent
  respondedAt?: string; // ISO date the invite was accepted/declined
}

export interface CreateInvitationPayload {
  receiverEmail: string;
  eventTitle: string;
  message: string;
  eventDate: string;
  location?: string;
}

export type InvitationDirection = 'sent' | 'received';

/** Generic API envelope so success/error handling is consistent everywhere. */
export interface ApiError {
  message: string;
  status: number;
}
