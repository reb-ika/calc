import type { StaffProfile, StaffRole } from '@safe-path/shared';
import argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { verify as verifyTotp } from 'otplib';
import type { DbClient } from '../../db/client.js';
import { sessions, staffUsers } from '../../db/schema.js';
import { decryptAes256Gcm, randomTokenBase64Url, sha256Hex } from '../../lib/crypto.js';
import { writeAuditLog } from '../audit/service.js';

const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

export const PRE_MFA_TTL_MS = 10 * 60 * 1000;
export const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
export const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const LOCKOUT_THRESHOLD = 5;
const BASE_LOCKOUT_MS = 30 * 1000;
const MAX_LOCKOUT_MS = 15 * 60 * 1000;

export class AccountLockedError extends Error {
  constructor() {
    super('Account temporarily locked');
    this.name = 'AccountLockedError';
  }
}

export interface LoginResult {
  staff: StaffProfile;
  sessionToken: string;
  expiresAt: Date;
}

function computeLockoutDurationMs(failedAttempts: number): number {
  const exponent = Math.max(0, failedAttempts - LOCKOUT_THRESHOLD);
  return Math.min(MAX_LOCKOUT_MS, BASE_LOCKOUT_MS * 2 ** exponent);
}

async function safeVerifyPassword(hash: string | null, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash ?? DUMMY_ARGON2_HASH, password);
  } catch {
    return false;
  }
}

export async function loginStaff(
  db: DbClient,
  email: string,
  password: string,
  now: Date = new Date(),
): Promise<LoginResult | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(staffUsers)
    .where(eq(staffUsers.email, normalizedEmail))
    .limit(1);

  const user = rows[0];
  if (!user) {
    await safeVerifyPassword(null, password);
    await writeAuditLog(db, {
      actorStaffId: null,
      action: 'auth.login.failed',
      objectType: 'staff_user',
      objectId: 'unknown',
      at: now,
    });
    return null;
  }

  if (user.locked_until && user.locked_until.getTime() > now.getTime()) {
    await safeVerifyPassword(null, password);
    await writeAuditLog(db, {
      actorStaffId: user.id,
      action: 'auth.login.locked',
      objectType: 'staff_user',
      objectId: user.id,
      at: now,
    });
    throw new AccountLockedError();
  }

  const passwordValid = await safeVerifyPassword(user.password_hash, password);
  if (!passwordValid) {
    const nextAttempts = user.failed_attempts + 1;
    const lockedUntil =
      nextAttempts >= LOCKOUT_THRESHOLD
        ? new Date(now.getTime() + computeLockoutDurationMs(nextAttempts))
        : null;

    await db
      .update(staffUsers)
      .set({
        failed_attempts: nextAttempts,
        locked_until: lockedUntil,
      })
      .where(eq(staffUsers.id, user.id));

    await writeAuditLog(db, {
      actorStaffId: user.id,
      action: lockedUntil ? 'auth.login.locked' : 'auth.login.failed',
      objectType: 'staff_user',
      objectId: user.id,
      at: now,
    });

    if (lockedUntil) {
      throw new AccountLockedError();
    }
    return null;
  }

  await db
    .update(staffUsers)
    .set({
      failed_attempts: 0,
      locked_until: null,
    })
    .where(eq(staffUsers.id, user.id));

  const sessionToken = randomTokenBase64Url(32);
  const tokenHash = sha256Hex(sessionToken);
  const expiresAt = new Date(now.getTime() + PRE_MFA_TTL_MS);

  await db.insert(sessions).values({
    token_hash: tokenHash,
    staff_id: user.id,
    mfa_verified: false,
    last_active_at: now,
    expires_at: expiresAt,
    created_at: now,
  });

  await writeAuditLog(db, {
    actorStaffId: user.id,
    action: 'auth.login.success',
    objectType: 'staff_user',
    objectId: user.id,
    at: now,
  });

  return {
    staff: {
      id: user.id,
      serviceId: user.service_id,
      role: user.role as StaffRole,
      email: user.email,
      mfaVerified: false,
    },
    sessionToken,
    expiresAt,
  };
}

export async function verifyStaffMfa(
  db: DbClient,
  staffId: string,
  oldSessionTokenHash: string,
  totpCode: string,
  appEncryptionKey: string,
  now: Date = new Date(),
): Promise<LoginResult | null> {
  const rows = await db.select().from(staffUsers).where(eq(staffUsers.id, staffId)).limit(1);
  const user = rows[0];
  if (!user) {
    return null;
  }

  const secret = decryptAes256Gcm(user.totp_secret_enc, appEncryptionKey);
  const result = await verifyTotp({ secret, token: totpCode });

  if (!result.valid) {
    await writeAuditLog(db, {
      actorStaffId: user.id,
      action: 'auth.mfa.failed',
      objectType: 'staff_user',
      objectId: user.id,
      at: now,
    });
    return null;
  }

  const newSessionToken = randomTokenBase64Url(32);
  const newTokenHash = sha256Hex(newSessionToken);
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  // Rotate session token immediately upon MFA verification.
  await db.transaction(async (tx) => {
    await tx.delete(sessions).where(eq(sessions.token_hash, oldSessionTokenHash));
    await tx.insert(sessions).values({
      token_hash: newTokenHash,
      staff_id: user.id,
      mfa_verified: true,
      last_active_at: now,
      expires_at: expiresAt,
      created_at: now,
    });
  });

  await writeAuditLog(db, {
    actorStaffId: user.id,
    action: 'auth.mfa.success',
    objectType: 'staff_user',
    objectId: user.id,
    at: now,
  });

  return {
    staff: {
      id: user.id,
      serviceId: user.service_id,
      role: user.role as StaffRole,
      email: user.email,
      mfaVerified: true,
    },
    sessionToken: newSessionToken,
    expiresAt,
  };
}

export async function logoutStaff(
  db: DbClient,
  staffId: string,
  sessionTokenHash: string,
  now: Date = new Date(),
): Promise<void> {
  await db.delete(sessions).where(eq(sessions.token_hash, sessionTokenHash));
  await writeAuditLog(db, {
    actorStaffId: staffId,
    action: 'auth.logout',
    objectType: 'staff_user',
    objectId: staffId,
    at: now,
  });
}
