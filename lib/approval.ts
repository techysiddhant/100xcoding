import "server-only";
import { createElement } from "react";
import * as Sentry from "@sentry/nextjs";
import { and, count, eq, inArray, sql } from "drizzle-orm";
import BetaApproved, { betaApprovedSubject } from "@/emails/beta-approved";
import { shouldAutoApprove } from "./access";
export { MAX_APPROVE_AT_ONCE } from "./access";
import { db } from "./db";
import { user } from "./db/schema";
import { sendEmail } from "./email";
import { getAutoApproveLimit, getSubmitLimit } from "./settings";
import { absoluteUrl, site } from "./site";

/** `role` may hold several comma-separated roles (Better Auth's admin plugin), e.g. "user,admin". */
export const isAdminRole = sql`'admin' = any(string_to_array(replace(coalesce(${user.role}, ''), ' ', ''), ','))`;

/** Accounts that use up the auto-approve limit: approved and not admins. */
export const countsTowardsLimit = and(eq(user.access, "approved"), sql`not (${isAdminRole})`);

/** One lock for every auto-approval, so two people verifying at once can't both take the last place. */
const LOCK = sql`select pg_advisory_xact_lock(hashtext('100x:auto-approve'))`;

/**
 * Called when someone verifies their email: approve them if the private limit allows.
 * Returns their access afterwards. Admins are approved regardless (and don't count).
 */
export async function autoApprove(userId: string): Promise<"approved" | "pending"> {
  const limit = await getAutoApproveLimit();
  return db.transaction(async (tx) => {
    await tx.execute(LOCK);
    const [me] = await tx
      .select({ access: user.access, admin: sql<boolean>`${isAdminRole}` })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    if (!me) return "pending";
    if (me.access === "approved") return "approved";

    if (!me.admin) {
      const [{ n }] = await tx.select({ n: count() }).from(user).where(countsTowardsLimit);
      if (!shouldAutoApprove({ approved: n, limit })) return "pending";
    }
    await tx
      .update(user)
      .set({ access: "approved", approvedAt: new Date(), approvedBy: "auto" })
      .where(and(eq(user.id, userId), eq(user.access, "pending")));
    return "approved";
  });
}

/** How many accounts use up the auto-approve limit right now. For the admin page only. */
export async function countApproved(): Promise<number> {
  const [{ n }] = await db.select({ n: count() }).from(user).where(countsTowardsLimit);
  return n;
}

/** Pause between approval emails, below Resend's default rate limit. */
const EMAIL_GAP_MS = 600;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type ApprovalResult = { approved: number; emailed: number; emailFailed: string[] };

/**
 * An admin approves waiting accounts (any number, past the limit too). Only verified accounts
 * that are still pending change, so approving twice is harmless and emails nobody twice.
 * Each newly approved person gets the "You're in" email; a failed email doesn't undo the
 * approval (the admin page offers to resend it).
 */
export async function approveByAdmin(ids: string[], adminId: string): Promise<ApprovalResult> {
  if (ids.length === 0) return { approved: 0, emailed: 0, emailFailed: [] };
  const approved = await db
    .update(user)
    .set({ access: "approved", approvedAt: new Date(), approvedBy: adminId })
    .where(and(inArray(user.id, ids), eq(user.access, "pending"), eq(user.emailVerified, true)))
    .returning({ id: user.id, name: user.name, email: user.email });

  // One at a time with a short gap: Resend refuses bursts (a few requests a second), so
  // sending all at once would fail most of a bulk approval.
  const sent: boolean[] = [];
  for (const [i, u] of approved.entries()) {
    if (i > 0) await sleep(EMAIL_GAP_MS);
    sent.push(await sendApprovalEmail(u));
  }
  return {
    approved: approved.length,
    emailed: sent.filter(Boolean).length,
    emailFailed: approved.filter((_, i) => !sent[i]).map((u) => u.email),
  };
}

/** Send (or resend) the "You're in" email to an approved account. True if it went out. */
export async function sendApprovalEmail(u: { id: string; name: string; email: string }): Promise<boolean> {
  try {
    const submitLimit = await getSubmitLimit();
    await sendEmail({
      to: u.email,
      subject: betaApprovedSubject,
      react: createElement(BetaApproved, {
        name: u.name,
        signInUrl: absoluteUrl("/sign-in?next=/dashboard"),
        feedbackEmail: site.contactEmail,
        submitLimit,
      }),
    });
    await db.update(user).set({ approvalEmailedAt: new Date() }).where(eq(user.id, u.id));
    return true;
  } catch (err) {
    console.error("[approval] approval email failed", err);
    Sentry.captureException(err, { tags: { area: "approval-email" } });
    return false;
  }
}

/** Resend the email to one approved account (from the admin page). */
export async function resendApprovalEmail(userId: string): Promise<boolean> {
  const [u] = await db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(and(eq(user.id, userId), eq(user.access, "approved")))
    .limit(1);
  return u ? sendApprovalEmail(u) : false;
}
