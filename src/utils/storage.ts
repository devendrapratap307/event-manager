/**
 * Thin wrapper around localStorage so every read/write goes through one
 * place. Swapping to secure cookie storage later only touches this file.
 */

const KEYS = {
  accessToken: 'em_access_token',
  refreshToken: 'em_refresh_token',
  currentUserId: 'em_current_user_id',
} as const;

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(KEYS.accessToken),
  getRefreshToken: (): string | null => localStorage.getItem(KEYS.refreshToken),
  getCurrentUserId: (): string | null => localStorage.getItem(KEYS.currentUserId),

  setSession: (accessToken: string, refreshToken: string, userId: string): void => {
    localStorage.setItem(KEYS.accessToken, accessToken);
    localStorage.setItem(KEYS.refreshToken, refreshToken);
    localStorage.setItem(KEYS.currentUserId, userId);
  },

  clear: (): void => {
    localStorage.removeItem(KEYS.accessToken);
    localStorage.removeItem(KEYS.refreshToken);
    localStorage.removeItem(KEYS.currentUserId);
  },
};
