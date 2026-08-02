const PALETTE = ['#B33A3A', '#3F6B52', '#B8923F', '#3C5A78', '#7A4E82', '#4A5170'];

/** Deterministically maps any string (e.g. a user id) to a stable accent color. */
export function colorFromSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
