import { API_ROUTES, ApiErrorSchema } from '@safe-path/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { DbClient } from '../../db/client.js';
import type { AppEnv } from '../../env.js';
import type { StaffStreamBus } from '../../lib/streamBus.js';
import { createStaffGuard } from '../../plugins/auth.js';
import { PassportForbiddenError, PassportNotFoundError } from '../intake/service.js';
import { InvalidPassportTransitionError } from '../passports/stateMachine.js';
import { ReferralCreateRequestSchema, ReferralResponseSchema } from './schema.js';
import { ReferralValidationError, createReferral } from './service.js';

export async function registerReferralsRoutes(
  app: FastifyInstance,
  db: DbClient,
  env: AppEnv,
  streamBus?: StaffStreamBus,
): Promise<void> {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();
  const guard = createStaffGuard(db, env, {
    permission: 'referral:create',
    requireCsrf: true,
  });

  typedApp.post(
    API_ROUTES.STAFF_REFERRALS,
    {
      preHandler: guard,
      schema: {
        body: ReferralCreateRequestSchema,
        response: {
          201: ReferralResponseSchema,
          400: ApiErrorSchema,
          403: ApiErrorSchema,
          404: ApiErrorSchema,
          409: ApiErrorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const referral = await createReferral(
          db,
          request.staff!,
          request.body.passportId,
          request.body.toServiceId,
          streamBus,
        );
        return reply.status(201).send(referral);
      } catch (error) {
        if (error instanceof PassportNotFoundError) {
          return reply.status(404).send({
            error: { code: 'NOT_FOUND', message: 'Passport not found' },
          });
        }
        if (error instanceof PassportForbiddenError) {
          return reply.status(403).send({
            error: { code: 'FORBIDDEN', message: 'Passport routed to another service' },
          });
        }
        if (error instanceof ReferralValidationError) {
          return reply.status(400).send({
            error: { code: 'VALIDATION_ERROR', message: error.message },
          });
        }
        if (error instanceof InvalidPassportTransitionError) {
          return reply.status(409).send({
            error: { code: 'INVALID_TRANSITION', message: error.message },
          });
        }
        throw error;
      }
    },
  );
}
