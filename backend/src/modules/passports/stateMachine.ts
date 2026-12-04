import type { PassportStatus } from '@safe-path/shared';

const ALLOWED_TRANSITIONS: Record<PassportStatus, readonly PassportStatus[]> = {
  issued: ['redeemed', 'expired', 'revoked'],
  redeemed: ['accepted', 'referred', 'closed', 'expired', 'revoked'],
  accepted: ['referred', 'closed', 'expired', 'revoked'],
  referred: ['accepted', 'closed', 'expired', 'revoked'],
  closed: [],
  expired: [],
  revoked: [],
};

export function canTransitionPassportStatus(from: PassportStatus, to: PassportStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertValidPassportTransition(from: PassportStatus, to: PassportStatus): void {
  if (!canTransitionPassportStatus(from, to)) {
    throw new InvalidPassportTransitionError(from, to);
  }
}

export class InvalidPassportTransitionError extends Error {
  readonly fromStatus: PassportStatus;
  readonly toStatus: PassportStatus;

  constructor(from: PassportStatus, to: PassportStatus) {
    super(`Invalid passport status transition from ${from} to ${to}`);
    this.name = 'InvalidPassportTransitionError';
    this.fromStatus = from;
    this.toStatus = to;
  }
}
