"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getAdmin } from "@/lib/admin";
import { approveByAdmin, MAX_APPROVE_AT_ONCE, resendApprovalEmail } from "@/lib/approval";

export type ActionResult = { ok: boolean; message: string };

const ids = z.array(z.string().min(1).max(100));

/** Admins only: approve waiting accounts and email each one. */
export async function approveUsers(userIds: string[]): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Admins only." };
  const parsed = ids.safeParse(userIds);
  if (!parsed.success || parsed.data.length === 0) return { ok: false, message: "Pick at least one account." };
  if (parsed.data.length > MAX_APPROVE_AT_ONCE) {
    return { ok: false, message: `Approve at most ${MAX_APPROVE_AT_ONCE} accounts at a time (each one is emailed).` };
  }

  const { approved, emailed, emailFailed } = await approveByAdmin(parsed.data, admin.id);
  refresh();
  if (approved === 0) return { ok: false, message: "Nothing changed: those accounts were already approved or aren't verified." };
  const people = `${approved} account${approved === 1 ? "" : "s"}`;
  if (emailFailed.length) {
    return {
      ok: false,
      message: `Approved ${people}, but the email failed for ${emailFailed.join(", ")}. Use "Resend email" on their rows.`,
    };
  }
  return { ok: true, message: `Approved ${people} and emailed ${emailed === 1 ? "them" : `all ${emailed}`}.` };
}

/** Admins only: send the "You're in" email again to one approved account. */
export async function resendEmail(userId: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, message: "Admins only." };
  const sent = await resendApprovalEmail(userId);
  refresh();
  return sent ? { ok: true, message: "Email sent." } : { ok: false, message: "The email failed again. Check Sentry or Resend." };
}
