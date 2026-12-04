import type { PassportStatus, ReferralResponse, ReferralStatus } from '@safe-path/shared';
import { eq } from 'drizzle-orm';
import type { DbClient } from '../../db/client.js';
import { passportEvents, passports, referrals, services } from '../../db/schema.js';
import type { StaffStreamBus } from '../../lib/streamBus.js';
import type { AuthenticatedStaff } from '../../plugins/auth.js';
import { writeAuditLog } from '../audit/service.js';
import { PassportForbiddenError, PassportNotFoundError } from '../intake/service.js';
import { assertValidPassportTransition } from '../passports/stateMachine.js';

export class ReferralValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReferralValidationError';
  }
}

export async function createReferral(
  db: DbClient,
  staff: AuthenticatedStaff,
  passportId: string,
  toServiceId: string,
  streamBus?: StaffStreamBus,
  now: Date = new Date(),
): Promise<ReferralResponse> {
  const [passportRows, targetServiceRows] = await Promise.all([
    db.select().from(passports).where(eq(passports.id, passportId)).limit(1),
    db.select({ id: services.id }).from(services).where(eq(services.id, toServiceId)).limit(1),
  ]);

  const passport = passportRows[0];
  if (!passport) {
    throw new PassportNotFoundError();
  }

  if (staff.role !== 'admin' && passport.routing !== staff.serviceId) {
    await writeAuditLog(db, {
      actorStaffId: staff.id,
      action: 'referral.create.denied',
      objectType: 'passport',
      objectId: passport.id,
      at: now,
    });
    throw new PassportForbiddenError();
  }

  if (targetServiceRows.length === 0) {
    throw new ReferralValidationError('Target service not found');
  }

  if (passport.routing === toServiceId) {
    throw new ReferralValidationError('Target service must differ from current service');
  }

  assertValidPassportTransition(passport.status as PassportStatus, 'referred');

  const inserted = await db.transaction(async (tx) => {
    const refRows = await tx
      .insert(referrals)
      .values({
        passport_id: passport.id,
        from_service_id: passport.routing,
        to_service_id: toServiceId,
        status: 'pending',
        created_at: now,
        updated_at: now,
      })
      .returning();

    const ref = refRows[0];
    if (!ref) {
      throw new Error('Failed to insert referral');
    }

    await tx
      .update(passports)
      .set({
        routing: toServiceId,
        status: 'referred',
        updated_at: now,
      })
      .where(eq(passports.id, passport.id));

    await tx.insert(passportEvents).values({
      passport_id: passport.id,
      service_id: toServiceId,
      event: 'referred',
      at: now,
    });

    return ref;
  });

  await writeAuditLog(db, {
    actorStaffId: staff.id,
    action: 'referral.created',
    objectType: 'referral',
    objectId: inserted.id,
    at: now,
  });

  streamBus?.publish('referral.created', {
    serviceId: toServiceId,
    status: 'referred',
  });

  return {
    id: inserted.id,
    passportId: inserted.passport_id,
    fromServiceId: inserted.from_service_id,
    toServiceId: inserted.to_service_id,
    status: inserted.status as ReferralStatus,
    createdAt: inserted.created_at.toISOString(),
  };
}
