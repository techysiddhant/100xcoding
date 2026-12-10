/**
 * Apply pending migrations from drizzle/. Railway runs this before each deploy goes live
 * (railway.json → preDeployCommand), so a failed migration stops the deploy instead of
 * starting an app that expects tables that aren't there.
 *
 * Plain Node with runtime dependencies only (drizzle-orm, pg): it must work in the
 * production image, where dev tools like drizzle-kit and tsx may be pruned.
 * Locally: node --env-file=.env scripts/migrate.mjs (or pnpm db:migrate).
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  const started = Date.now();
  await migrate(drizzle({ client: pool }), { migrationsFolder: new URL("../drizzle", import.meta.url).pathname });
  console.log(`✓ Migrations applied (${Date.now() - started} ms).`);
} catch (e) {
  console.error("✗ Migration failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await pool.end();
}
