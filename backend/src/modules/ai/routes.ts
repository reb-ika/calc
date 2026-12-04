import { API_ROUTES } from '@safe-path/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { AppEnv } from '../../env.js';
import type { LlmProvider } from '../../lib/llm/provider.js';
import { AiClassifyRequestSchema, AiClassifyResponseSchema } from './schema.js';
import { classifyTextShell } from './service.js';

export async function registerAiRoutes(
  app: FastifyInstance,
  env: AppEnv,
  provider?: LlmProvider,
): Promise<void> {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();

  typedApp.post(
    API_ROUTES.AI_CLASSIFY,
    {
      config: {
        rateLimit: {
          max: 20,
          timeWindow: '1 minute',
        },
      },
      schema: {
        body: AiClassifyRequestSchema,
        response: {
          200: AiClassifyResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const result = await classifyTextShell(request.body, env, provider);
      return reply.status(200).send(result);
    },
  );
}
