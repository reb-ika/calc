import type {
  AlertCreateRequest,
  AlertCreateResponse,
  AlertKind,
  AlertStatus,
} from '@safe-path/shared';
import type { DbClient } from '../../db/client.js';
import { alerts } from '../../db/schema.js';
import type { StaffStreamBus } from '../../lib/streamBus.js';

/**
 * SIMULATED alert workflow — stores coarse region & kind only (no personal data),
 * notifies opted-in responder/admin SSE streams, and NEVER dispatches police or external agencies.
 */
export async function createSimulatedAlert(
  db: DbClient,
  input: AlertCreateRequest,
  streamBus?: StaffStreamBus,
  now: Date = new Date(),
): Promise<AlertCreateResponse> {
  const rows = await db
    .insert(alerts)
    .values({
      kind: input.kind,
      region_coarse: input.regionCoarse,
      status: 'open',
      created_at: now,
    })
    .returning();

  const row = rows[0];
  if (!row) {
    throw new Error('Failed to create alert');
  }

  streamBus?.publish('alert.created', {
    kind: row.kind as AlertKind,
    regionCoarse: row.region_coarse,
  });

  return {
    id: row.id,
    kind: row.kind as AlertKind,
    regionCoarse: row.region_coarse,
    status: row.status as AlertStatus,
    simulated: true,
    notice: 'SIMULATED ALERT: Visible to opted-in demo responders only. No automatic dispatch.',
    createdAt: row.created_at.toISOString(),
  };
}
