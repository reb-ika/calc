import { buildApp } from './app.js';
import { createDbClient } from './db/client.js';
import { loadEnv } from './env.js';

async function start(): Promise<void> {
  const env = loadEnv();
  const { db, pool } = createDbClient(env.DATABASE_URL);
  const app = await buildApp(env, { db });

  const shutdown = async () => {
    await app.close();
    await pool.end();
  };

  process.once('SIGINT', () => {
    void shutdown().finally(() => process.exit(0));
  });
  process.once('SIGTERM', () => {
    void shutdown().finally(() => process.exit(0));
  });

  await app.listen({
    port: env.PORT,
    host: '0.0.0.0',
  });
}

start().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Failed to start API server');
  process.exit(1);
});
