import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db";

/**
 * For Docker's health check and the deploy script: 200 when the app can reach the database,
 * 503 when it can't. Says nothing else about the server.
 */
export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "error" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
