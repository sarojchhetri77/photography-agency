/**
 * Slows down password guessing: five tries per address, then a wait.
 * Kept in memory, which suits one server process. With several, move it to shared storage.
 */
const LIMIT = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; until: number }>();

/** Counts a try before the password is checked, so parallel requests can't slip past the limit. */
export function takeAttempt(address: string, now = Date.now()) {
  for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key);
  const entry = attempts.get(address) ?? { count: 0, until: now + WINDOW_MS };
  if (entry.count >= LIMIT) return false;
  entry.count += 1;
  attempts.set(address, entry);
  return true;
}

export const clearAttempts = (address: string) => attempts.delete(address);
