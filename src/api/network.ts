import type { ApiError } from '../types';

/** Thrown by mock services so callers can handle errors the same way they will with real HTTP calls. */
export class ApiRequestError extends Error implements ApiError {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
    this.name = 'ApiRequestError';
  }
}

/**
 * Simulates network latency so loading states in the UI behave like they
 * will against a real Go/Fiber backend over HTTP.
 */
export function withLatency<T>(result: T, ms = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(result), ms));
}
