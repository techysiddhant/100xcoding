import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { config } from "dotenv";
config({ path: ".env" });
const sql = neon(env.DATABASE_URL);
import * as schema from "./schema";
import { env } from "@/env";

const db = drizzle(sql, {
  schema,
});

export default db;
