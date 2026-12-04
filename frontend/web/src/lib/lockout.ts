// OWNER: Elsa | TASK: B6
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000;
let failedAttempts = 0;
let lockedUntil = 0;
export function isLocked(now = Date.now()): boolean {
  return lockedUntil > now;
}
export function remainingLockoutMs(now = Date.now()): number {
  return Math.max(0, lockedUntil - now);
}
export function recordFailedAttempt(now = Date.now()): {
  locked: boolean;
  attemptsRemaining: number;
} {
  if (isLocked(now)) return { locked: true, attemptsRemaining: 0 };
  failedAttempts += 1;
  if (failedAttempts >= MAX_ATTEMPTS) {
    lockedUntil = now + LOCKOUT_MS;
    failedAttempts = 0;
    return { locked: true, attemptsRemaining: 0 };
  }
  return { locked: false, attemptsRemaining: MAX_ATTEMPTS - failedAttempts };
}
export function resetLockout(): void {
  failedAttempts = 0;
  lockedUntil = 0;
}
