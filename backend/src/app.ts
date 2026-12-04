import Fastify, { LogController } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import type { AppEnv } from './env.js';
import { AnthropicLlmProvider } from './lib/llm/anthropic.js';
import type { LlmProvider } from './lib/llm/provider.js';
import { registerAiRoutes } from './modules/ai/routes.js';
import { AiClassificationService } from './modules/ai/service.js';
import { registerHealthRoutes } from './modules/health/routes.js';
import { registerCorsPlugin } from './plugins/cors.js';
import { registerErrorHandlers } from './plugins/errors.js';
import { registerHelmetPlugin } from './plugins/helmet.js';
import { buildLoggerOptions } from './plugins/logger.js';
import { registerRateLimitPlugin } from './plugins/rateLimit.js';

class SilentRequestLogController extends LogController {
  override isLogDisabled(): boolean {
    return true;
  }
}

export interface BuildAppOptions {
  llmProvider?: LlmProvider;
  reviewedContentIds?: ReadonlySet<string>;
  aiTimeoutMs?: number;
  aiMaxPerIpPerMinute?: number;
  aiMaxPerSessionPerMinute?: number;
}

export async function buildApp(env: AppEnv, options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: buildLoggerOptions(env.LOG_LEVEL),
    logController: new SilentRequestLogController(),
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  registerErrorHandlers(app);
  await registerHelmetPlugin(app);
  await registerCorsPlugin(app, env.CORS_ORIGINS);
  await registerRateLimitPlugin(app);

  const llmProvider =
    options.llmProvider ??
    new AnthropicLlmProvider({
      apiKey: env.ANTHROPIC_API_KEY,
      model: env.AI_MODEL,
    });

  const aiService = new AiClassificationService({
    aiEnabled: env.AI_ENABLED,
    provider: llmProvider,
    reviewedContentIds: options.reviewedContentIds ?? new Set<string>(),
    ...(options.aiTimeoutMs !== undefined ? { timeoutMs: options.aiTimeoutMs } : {}),
    ...(options.aiMaxPerIpPerMinute !== undefined
      ? { maxPerIpPerMinute: options.aiMaxPerIpPerMinute }
      : {}),
    ...(options.aiMaxPerSessionPerMinute !== undefined
      ? { maxPerSessionPerMinute: options.aiMaxPerSessionPerMinute }
      : {}),
  });

  await app.register(registerHealthRoutes, { prefix: '/api/v1' });
  await app.register(
    async (instance) => {
      registerAiRoutes(instance, aiService);
    },
    { prefix: '/api/v1' },
  );

  return app;
}
