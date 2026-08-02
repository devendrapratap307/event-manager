import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types';
import type { IAuthService } from './interfaces';
import { mockDb } from './mockDb';
import { ApiRequestError, withLatency } from './network';
import { createToken, decodeToken, isTokenExpired } from '../utils/jwt';
import { tokenStorage } from '../utils/storage';
import { validators, firstError } from '../utils/validators';

const ACCESS_TOKEN_TTL_SECONDS = 60 * 60; // 1 hour, mirrors a typical short-lived JWT
const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function issueSession(user: { id: string; email: string; name: string }): AuthResponse {
  const stored = mockDb.findUserById(user.id)!;
  const accessToken = createToken({ sub: user.id, email: user.email, name: user.name }, ACCESS_TOKEN_TTL_SECONDS);
  const refreshToken = createToken({ sub: user.id, email: user.email, name: user.name }, REFRESH_TOKEN_TTL_SECONDS);
  tokenStorage.setSession(accessToken, refreshToken, user.id);

  const payload = decodeToken(accessToken)!;
  return {
    token: accessToken,
    refreshToken,
    user: mockDb.toPublicUser(stored),
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  };
}

class MockAuthService implements IAuthService {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const error = firstError([
      [validators.isEmail(payload.email), 'Enter a valid email address.'],
      [validators.isNotEmpty(payload.password), 'Password is required.'],
    ]);
    if (error) throw new ApiRequestError(error, 422);

    const user = mockDb.findUserByEmail(payload.email);
    if (!user || user.passwordHash !== mockDb.hashPassword(payload.password)) {
      return withLatency(undefined, 400).then(() => {
        throw new ApiRequestError('Invalid email or password.', 401);
      });
    }

    return withLatency(issueSession(user));
  }

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const error = firstError([
      [validators.isNotEmpty(payload.name), 'Name is required.'],
      [validators.isEmail(payload.email), 'Enter a valid email address.'],
      [validators.minLength(payload.password, 6), 'Password must be at least 6 characters.'],
    ]);
    if (error) throw new ApiRequestError(error, 422);

    if (mockDb.findUserByEmail(payload.email)) {
      return withLatency(undefined, 300).then(() => {
        throw new ApiRequestError('An account with that email already exists.', 409);
      });
    }

    const user = mockDb.createUser(payload);
    return withLatency(issueSession(user));
  }

  async logout(): Promise<void> {
    tokenStorage.clear();
    return withLatency(undefined, 150);
  }

  async getSession(): Promise<User> {
    const token = tokenStorage.getAccessToken();
    if (!token || isTokenExpired(token)) {
      throw new ApiRequestError('Session expired. Please sign in again.', 401);
    }
    const decoded = decodeToken(token);
    const stored = decoded ? mockDb.findUserById(decoded.sub) : undefined;
    if (!decoded || !stored) {
      throw new ApiRequestError('Session invalid. Please sign in again.', 401);
    }
    return withLatency(mockDb.toPublicUser(stored), 200);
  }
}

export const authService = new MockAuthService();
