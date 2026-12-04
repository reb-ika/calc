import Fastify, { LogController } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import type { DbClient } from './db/client.js';
import type { AppEnv } from './env.js';
import { registerHealthRoutes } from './modules/health/routes.js';
import { registerPassportsRoutes, type PassportRouteOptions } from './modules/passports/routes.js';
import { registerServicesRoutes } from './modules/services/routes.js';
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
  db?: DbClient;
  passportRoutes?: PassportRouteOptions;
}

export async function buildApp(env: AppEnv, options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: buildLoggerOptions(env.LOG_LEVEL),
    logController: new SilentRequestLogController(),
    bodyLimit: 64 * 1024,
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  registerErrorHandlers(app);
  await registerHelmetPlugin(app);
  await registerCorsPlugin(app, env.CORS_ORIGINS);
  await registerRateLimitPlugin(app);

  await app.register(registerHealthRoutes, { prefix: '/api/v1' });

  if (options.db) {
    const db = options.db;
    await app.register(
      async (scopedApp) => {
        await registerServicesRoutes(scopedApp, db);
        await registerPassportsRoutes(scopedApp, db, options.passportRoutes);
      },
      { prefix: '/api/v1' },
    );
  }

  return app;
}
