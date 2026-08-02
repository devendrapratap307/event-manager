export const validators = {
  isEmail: (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),

  isNotEmpty: (value: string): boolean => value.trim().length > 0,

  minLength: (value: string, length: number): boolean => value.trim().length >= length,
};

export interface FieldError {
  field: string;
  message: string;
}

/** Runs a list of (predicate, message) checks and returns the first failure, or null. */
export function firstError(
  checks: Array<[boolean, string]>
): string | null {
  const failed = checks.find(([passed]) => !passed);
  return failed ? failed[1] : null;
}
