import "server-only";
import { and, count, eq, not, or, sql, type SQL } from "drizzle-orm";
import { isAdminRole } from "./approval";
import { db } from "./db";
import { user } from "./db/schema";

export type AccountTab = "waiting" | "approved" | "unverified" | "all";

const isAdmin = sql`(${isAdminRole})`;

/** Which accounts each tab of /admin/users holds. Admins never wait: they always have access. */
export const accountsIn: Record<AccountTab, SQL | undefined> = {
  waiting: and(eq(user.emailVerified, true), eq(user.access, "pending"), not(isAdmin)),
  approved: and(eq(user.emailVerified, true), or(eq(user.access, "approved"), isAdmin)),
  unverified: eq(user.emailVerified, false),
  all: undefined,
};

/** How many accounts each tab holds. For admin pages only. */
export async function countAccounts(): Promise<Record<AccountTab, number>> {
  const [counts] = await db
    .select({
      waiting: sql<number>`count(*) filter (where ${accountsIn.waiting})`.mapWith(Number),
      approved: sql<number>`count(*) filter (where ${accountsIn.approved})`.mapWith(Number),
      unverified: sql<number>`count(*) filter (where ${accountsIn.unverified})`.mapWith(Number),
      all: count(),
    })
    .from(user);
  return counts;
}
