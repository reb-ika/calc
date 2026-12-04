import { and, inArray, lte } from 'drizzle-orm';
import type { DbClient } from '../../db/client.js';
import { passportEvents, passports } from '../../db/schema.js';

const NON_TERMINAL_STATUSES = ['issued', 'redeemed', 'accepted', 'referred'] as const;

export async function expireStalePassports(db: DbClient, now: Date = new Date()): Promise<number> {
  return db.transaction(async (tx) => {
    const expiredRows = await tx
      .update(passports)
      .set({
        status: 'expired',
        ciphertext: null,
        iv: null,
        updated_at: now,
      })
      .where(
        and(inArray(passports.status, [...NON_TERMINAL_STATUSES]), lte(passports.expires_at, now)),
      )
      .returning({
        id: passports.id,
        routing: passports.routing,
      });

    if (expiredRows.length > 0) {
      await tx.insert(passportEvents).values(
        expiredRows.map((row) => ({
          passport_id: row.id,
          service_id: row.routing,
          event: 'expired',
          at: now,
        })),
      );
    }

    return expiredRows.length;
  });
}

export function startPassportExpiryWorker(db: DbClient, intervalMs = 60_000): { stop: () => void } {
  const timer = setInterval(() => {
    void expireStalePassports(db).catch(() => {
      // Errors are swallowed in background tick; never log payloads.
    });
  }, intervalMs);

  timer.unref();

  return {
    stop: () => clearInterval(timer),
  };
}
