import type {
  AuthResponse,
  CreateInvitationPayload,
  Invitation,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types';

export interface IAuthService {
  login(payload: LoginPayload): Promise<AuthResponse>;
  register(payload: RegisterPayload): Promise<AuthResponse>;
  logout(): Promise<void>;
  /** Restores a session from a stored token, or throws if invalid/expired. */
  getSession(): Promise<User>;
}

export interface IUserService {
  getProfile(userId: string): Promise<User>;
  updateProfile(userId: string, patch: Partial<Pick<User, 'name' | 'bio' | 'location'>>): Promise<User>;
}

export interface IInvitationService {
  list(userId: string): Promise<Invitation[]>;
  send(fromUserId: string, payload: CreateInvitationPayload): Promise<Invitation>;
  respond(invitationId: string, status: 'accepted' | 'declined'): Promise<Invitation>;
}
