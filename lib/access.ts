/**
 * Beta access rules, free of I/O so they're easy to test:
 *
 * - Every account starts `pending`.
 * - At email verification it's approved automatically while fewer non-admin accounts are
 *   approved than the private auto-approve limit (an admin setting; 0 = nobody automatically).
 * - Past the limit it stays pending until an admin approves it. Admins aren't bound by the limit.
 * - Admins always have access and don't count towards the limit.
 */

export type Access = "pending" | "approved";

/** Most accounts one admin click approves: each gets an email, sent one by one. */
export const MAX_APPROVE_AT_ONCE = 100;

export function shouldAutoApprove({ approved, limit }: { approved: number; limit: number }): boolean {
  return limit > 0 && approved < limit;
}

/** May use Labs: approved, or an admin (whose access never depends on the column). */
export function hasAccess(user: { access?: string | null; isAdmin: boolean }): boolean {
  return user.isAdmin || user.access === "approved";
}
