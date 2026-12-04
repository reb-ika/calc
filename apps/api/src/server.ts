import { buildApp } from './app.js';
import { loadEnv } from './env.js';

async function start(): Promise<void> {
  const env = loadEnv();
  const app = await buildApp(env);

  await app.listen({
    port: env.PORT,
    host: '0.0.0.0',
  });
}

start().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Failed to start API server');
  process.exit(1);
});
