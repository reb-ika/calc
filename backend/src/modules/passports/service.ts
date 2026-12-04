import type {
  PassportCreateRequest,
  PassportCreateResponse,
  PassportRevokeResponse,
  PassportStatus,
  PassportStatusRequest,
  PassportStatusResponse,
} from '@safe-path/shared';
import { PASSPORT_TTL_HOURS } from '@safe-path/shared';
import argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import type { DbClient } from '../../db/client.js';
import { passportEvents, passports, services } from '../../db/schema.js';
import { generatePassportCode } from '../../lib/codes.js';
import { constantTimeEqualHex, randomTokenBase64Url, sha256Hex } from '../../lib/crypto.js';
import { assertValidPassportTransition } from './stateMachine.js';

// Precomputed dummy argon2id hash used to keep verification timing uniform on unknown codes.
const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

export class PassportRoutingError extends Error {
  constructor() {
    super('Invalid routing service');
    this.name = 'PassportRoutingError';
  }
}

export interface CreatePassportDeps {
  codeGenerator?: () => string;
  now?: Date;
}

function isUniqueCodeViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const err = error as { code?: unknown; cause?: { code?: unknown } };
  return err.code === '23505' || err.cause?.code === '23505';
}

export async function createPassport(
  db: DbClient,
  input: PassportCreateRequest,
  deps: CreatePassportDeps = {},
): Promise<PassportCreateResponse> {
  const targetService = await db
    .select({ id: services.id })
    .from(services)
    .where(eq(services.id, input.routing))
    .limit(1);

  if (targetService.length === 0) {
    throw new PassportRoutingError();
  }

  const now = deps.now ?? new Date();
  const expiresAt = new Date(now.getTime() + PASSPORT_TTL_HOURS * 60 * 60 * 1000);
  const revokeToken = randomTokenBase64Url(32);
  const revokeTokenHash = sha256Hex(revokeToken);
  const codeWordHash = input.codeWord
    ? await argon2.hash(input.codeWord, { type: argon2.argon2id })
    : null;
  const makeCode = deps.codeGenerator ?? (() => generatePassportCode());

  const maxAttempts = 5;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const code = makeCode();
    try {
      const inserted = await db.transaction(async (tx) => {
        const rows = await tx
          .insert(passports)
          .values({
            code,
            ciphertext: input.ciphertext,
            iv: input.iv,
            scopes: input.scopes,
            routing: input.routing,
            status: 'issued',
            code_word_hash: codeWordHash,
            revoke_token_hash: revokeTokenHash,
            created_at: now,
            updated_at: now,
            expires_at: expiresAt,
          })
          .returning({
            id: passports.id,
            code: passports.code,
            expires_at: passports.expires_at,
          });

        const created = rows[0];
        if (!created) {
          throw new Error('Failed to insert passport');
        }

        await tx.insert(passportEvents).values({
          passport_id: created.id,
          service_id: input.routing,
          event: 'issued',
          at: now,
        });

        return created;
      });

      return {
        id: inserted.id,
        code: inserted.code,
        expiresAt: inserted.expires_at.toISOString(),
        revokeToken,
      };
    } catch (error) {
      if (isUniqueCodeViolation(error) && attempt < maxAttempts - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new Error('Exhausted unique passport code generation retries');
}

async function safeVerifyArgon2(hash: string | null, secret: string): Promise<boolean> {
  try {
    return await argon2.verify(hash ?? DUMMY_ARGON2_HASH, secret);
  } catch {
    return false;
  }
}

export async function checkPassportStatus(
  db: DbClient,
  input: PassportStatusRequest,
  now: Date = new Date(),
): Promise<PassportStatusResponse | null> {
  const rows = await db
    .select()
    .from(passports)
    .where(eq(passports.code, input.code.toUpperCase()))
    .limit(1);

  const row = rows[0];

  let authorized = false;
  if (input.revokeToken) {
    const candidateHash = sha256Hex(input.revokeToken);
    authorized = row ? constantTimeEqualHex(row.revoke_token_hash, candidateHash) : false;
  } else if (input.codeWord) {
    const verified = await safeVerifyArgon2(row?.code_word_hash ?? null, input.codeWord);
    authorized = Boolean(row?.code_word_hash && verified);
  }

  if (!row || !authorized) {
    return null;
  }

  let currentStatus = row.status as PassportStatus;
  let updatedAt = row.updated_at;

  if (
    row.expires_at.getTime() <= now.getTime() &&
    currentStatus !== 'expired' &&
    currentStatus !== 'revoked' &&
    currentStatus !== 'closed'
  ) {
    await db.transaction(async (tx) => {
      await tx
        .update(passports)
        .set({
          status: 'expired',
          ciphertext: null,
          iv: null,
          updated_at: now,
        })
        .where(eq(passports.id, row.id));

      await tx.insert(passportEvents).values({
        passport_id: row.id,
        service_id: row.routing,
        event: 'expired',
        at: now,
      });
    });

    currentStatus = 'expired';
    updatedAt = now;
  } else {
    await db.insert(passportEvents).values({
      passport_id: row.id,
      service_id: row.routing,
      event: 'status_checked',
      at: now,
    });
  }

  return {
    status: currentStatus,
    expiresAt: row.expires_at.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}

export async function revokePassport(
  db: DbClient,
  id: string,
  revokeToken: string,
  now: Date = new Date(),
): Promise<PassportRevokeResponse | null> {
  const rows = await db.select().from(passports).where(eq(passports.id, id)).limit(1);
  const row = rows[0];
  const candidateHash = sha256Hex(revokeToken);

  if (!row || !constantTimeEqualHex(row.revoke_token_hash, candidateHash)) {
    return null;
  }

  const currentStatus = row.status as PassportStatus;
  if (currentStatus === 'revoked') {
    return {
      id: row.id,
      status: 'revoked',
      revokedAt: row.updated_at.toISOString(),
    };
  }

  assertValidPassportTransition(currentStatus, 'revoked');

  await db.transaction(async (tx) => {
    await tx
      .update(passports)
      .set({
        status: 'revoked',
        ciphertext: null,
        iv: null,
        updated_at: now,
      })
      .where(eq(passports.id, row.id));

    await tx.insert(passportEvents).values({
      passport_id: row.id,
      service_id: row.routing,
      event: 'revoked',
      at: now,
    });
  });

  return {
    id: row.id,
    status: 'revoked',
    revokedAt: now.toISOString(),
  };
}
