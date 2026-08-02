/**
 * Minimal JWT-shaped token utility used by the mock backend.
 *
 * It produces a real header.payload.signature structure so the rest of the
 * app (and a future real backend swap) can treat the token as an opaque
 * bearer string. The "signature" is a simple hash, NOT cryptographically
 * secure - this only exists to simulate the shape of a real JWT in the
 * absence of a live server. The real Go backend must sign with HS256/RS256.
 */

export interface JwtPayload {
  sub: string; // user id
  email: string;
  name: string;
  iat: number; // issued-at (seconds)
  exp: number; // expiry (seconds)
}

const HEADER = { alg: 'HS256', typ: 'JWT' };

function base64UrlEncode(input: string): string {
  return btoa(unescape(encodeURIComponent(input)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(
    input.length + ((4 - (input.length % 4)) % 4),
    '='
  );
  return decodeURIComponent(escape(atob(padded)));
}

/** Cheap deterministic "signature" so tokens are tamper-evident within this session. */
function fakeSign(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = (hash << 5) - hash + data.charCodeAt(i);
    hash |= 0;
  }
  return base64UrlEncode(String(hash));
}

export function createToken(payload: Omit<JwtPayload, 'iat' | 'exp'>, ttlSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = { ...payload, iat: now, exp: now + ttlSeconds };
  const encodedHeader = base64UrlEncode(JSON.stringify(HEADER));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = fakeSign(`${encodedHeader}.${encodedPayload}`);
  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    return JSON.parse(base64UrlDecode(payload)) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeToken(token);
  if (!payload) return true;
  return payload.exp * 1000 < Date.now();
}
