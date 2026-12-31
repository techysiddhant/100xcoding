import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../env";
import * as schema from "./schema";

// Reuse one pool across hot reloads in development. DATABASE_POOL_MAX: at most this many
// connections (default 10); the VPS's shared Postgres has 40 for every app together.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

const pool = globalForDb.pgPool ?? new Pool({ connectionString: env.DATABASE_URL, max: Number(process.env.DATABASE_POOL_MAX) || 10 });
if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

export const db = drizzle({ client: pool, schema });
export { schema };
