import type { User } from '../types';
import type { IUserService } from './interfaces';
import { mockDb } from './mockDb';
import { ApiRequestError, withLatency } from './network';
import { validators, firstError } from '../utils/validators';

class MockUserService implements IUserService {
  async getProfile(userId: string): Promise<User> {
    const user = mockDb.findUserById(userId);
    if (!user) throw new ApiRequestError('User not found.', 404);
    return withLatency(mockDb.toPublicUser(user), 200);
  }

  async updateProfile(
    userId: string,
    patch: Partial<Pick<User, 'name' | 'bio' | 'location'>>
  ): Promise<User> {
    const error = firstError([
      [patch.name === undefined || validators.isNotEmpty(patch.name), 'Name cannot be empty.'],
    ]);
    if (error) throw new ApiRequestError(error, 422);

    const updated = mockDb.updateUser(userId, patch);
    if (!updated) throw new ApiRequestError('User not found.', 404);
    return withLatency(mockDb.toPublicUser(updated), 300);
  }
}

export const userService = new MockUserService();
