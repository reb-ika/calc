import { API_ROUTES } from '@safe-path/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { DbClient } from '../../db/client.js';
import type { StaffStreamBus } from '../../lib/streamBus.js';
import { AlertCreateRequestSchema, AlertCreateResponseSchema } from './schema.js';
import { createSimulatedAlert } from './service.js';

export async function registerAlertsRoutes(
  app: FastifyInstance,
  db: DbClient,
  streamBus?: StaffStreamBus,
): Promise<void> {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.post(
    API_ROUTES.ALERTS,
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '1 minute',
        },
      },
      schema: {
        body: AlertCreateRequestSchema,
        response: {
          201: AlertCreateResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const alert = await createSimulatedAlert(db, request.body, streamBus);
      return reply.status(201).send(alert);
    },
  );
}
