// OWNER: Jemmy | TASK: A6 | STATUS: implemented (synthetic seed only)
import { loadEnv } from '../backend/src/env.js';
import { createDbClient, runMigrations } from '../backend/src/db/client.js';
import { assertSafeSeedEnvironment, seedDatabase } from '../backend/src/db/seed/index.js';

async function main(): Promise<void> {
  assertSafeSeedEnvironment();
  const env = loadEnv();
  const { db, pool } = createDbClient(env.DATABASE_URL);

  try {
    await runMigrations(db);
    const result = await seedDatabase(db, env.APP_ENCRYPTION_KEY);

    console.log(
      `Seeded ${result.servicesCount} SYNTHETIC services (idempotent; verified_by = NULL).`,
    );

    if (result.createdStaff.length > 0) {
      console.log('Generated SYNTHETIC dev staff credentials (printed ONCE, never committed):');
      for (const staff of result.createdStaff) {
        console.log(
          `  - ${staff.email} | role=${staff.role} | service=${staff.serviceId} | password=${staff.password} | totpSecret=${staff.totpSecret}`,
        );
      }
    } else {
      console.log('Synthetic dev staff accounts already exist; no new credentials generated.');
    }
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : 'Seed failed');
  process.exit(1);
});
