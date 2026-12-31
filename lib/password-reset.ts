import "server-only";
import { io } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { db, schema } from "./db";

/** The email a reset link is for, or null if the link is wrong, used or expired. Doesn't use the link up. */
export async function getResetEmail(token: string): Promise<string | null> {
  await io();
  const { internalAdapter } = await auth.$context;
  const link = await internalAdapter.findVerificationValue(`reset-password:${token}`);
  if (!link || link.expiresAt < new Date()) return null;
  const [user] = await db.select({ email: schema.user.email }).from(schema.user).where(eq(schema.user.id, link.value)).limit(1);
  return user?.email ?? null;
}
