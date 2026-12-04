import { sql } from 'drizzle-orm';
import { createDbClient, runMigrations, type DbClient } from '../db/client.js';
import { parseEnv, type AppEnv } from '../env.js';

export const TEST_APP_ENCRYPTION_KEY = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

export function getTestDatabaseUrl(): string {
  return (
    process.env['TEST_DATABASE_URL'] ??
    'postgresql://safepath_dev:safepath_dev_local_only@127.0.0.1:5434/safepath_test'
  );
}

export function createTestEnv(overrides: Record<string, string | undefined> = {}): AppEnv {
  return parseEnv({
    NODE_ENV: 'test',
    PORT: '3001',
    DATABASE_URL: getTestDatabaseUrl(),
    CORS_ORIGINS: 'http://localhost:5173,http://localhost:5174',
    LOG_LEVEL: 'silent',
    APP_ENCRYPTION_KEY: TEST_APP_ENCRYPTION_KEY,
    AI_ENABLED: 'false',
    AI_MODEL: '',
    ANTHROPIC_API_KEY: '',
    ...overrides,
  });
}

export async function setupTestDb() {
  const { db, pool } = createDbClient(getTestDatabaseUrl());
  await runMigrations(db);
  return { db, pool };
}

export async function resetAllTables(db: DbClient): Promise<void> {
  await db.execute(
    sql`TRUNCATE TABLE alerts, audit_log, referrals, passport_events, passports, sessions, staff_users, services CASCADE`,
  );
}
