"use server";

import { createElement } from "react";
import { after } from "next/server";
import { and, eq, gt, isNull, lt, or } from "drizzle-orm";
import { z } from "zod";
import WaitlistConfirm, { waitlistConfirmSubject } from "@/emails/waitlist-confirm";
import WaitlistWelcome, { waitlistWelcomeSubject } from "@/emails/waitlist-welcome";
import { db, schema } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { createRateLimiter } from "@/lib/rate-limit";
import {
  WAITLIST_CONFIRM_HOURS,
  WAITLIST_RESEND_MINUTES,
  hashConfirmToken,
  newConfirmToken,
} from "@/lib/waitlist";

export type WaitlistState = {
  status: "idle" | "success" | "error";
  message: string;
};

const siteUrl = () => env.BETTER_AUTH_URL.replace(/\/$/, "");

const input = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  source: z.enum(["hero", "footer"]).catch("hero"),
  // Honeypot: real people never see or fill this field.
  company: z.string().max(0).optional().or(z.literal("")),
});

// 5 attempts per 10 minutes per IP.
const isLimited = createRateLimiter({ max: 5, windowMs: 10 * 60 * 1000 });

// The same answer whatever happened (new, already waiting, already confirmed), so the form
// can't be used to find out who is on the list.
const CHECK_INBOX =
  "Thanks! Check your inbox. If you haven't confirmed yet, we've sent you a link to save your spot.";

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  if (await isLimited()) {
    return { status: "error", message: "Too many attempts. Please try again in a few minutes." };
  }

  const parsed = input.safeParse({
    email: formData.get("email"),
    source: formData.get("source"),
    company: formData.get("company") ?? "",
  });

  if (!parsed.success) {
    const emailIssue = parsed.error.issues.find((i) => i.path[0] === "email");
    // A filled honeypot gets a quiet "success" so bots learn nothing.
    if (!emailIssue) return { status: "success", message: CHECK_INBOX };
    return { status: "error", message: emailIssue.message };
  }

  const { email, source } = parsed.data;
  const now = new Date();
  const { token, hash } = newConfirmToken();
  const fresh = {
    confirmTokenHash: hash,
    confirmSentAt: now,
    confirmExpiresAt: new Date(now.getTime() + WAITLIST_CONFIRM_HOURS * 60 * 60 * 1000),
  };

  let shouldSend = false;
  try {
    // New address: add it with a token. Known but unconfirmed address: give it a new token,
    // but at most once every few minutes so nobody can flood an inbox. Confirmed: no change.
    const rows = await db
      .insert(schema.waitlist)
      .values({ email, source, ...fresh })
      .onConflictDoUpdate({
        target: schema.waitlist.email,
        set: fresh,
        setWhere: and(
          isNull(schema.waitlist.confirmedAt),
          or(
            isNull(schema.waitlist.confirmSentAt),
            lt(
              schema.waitlist.confirmSentAt,
              new Date(now.getTime() - WAITLIST_RESEND_MINUTES * 60 * 1000),
            ),
          ),
        ),
      })
      .returning({ id: schema.waitlist.id });
    shouldSend = rows.length > 0;
  } catch (err) {
    console.error("waitlist insert failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }

  if (shouldSend) {
    const url = `${siteUrl()}/waitlist/confirm?token=${token}`;
    // Sent after the response so the form stays fast.
    after(async () => {
      try {
        await sendEmail({
          to: email,
          subject: waitlistConfirmSubject,
          react: createElement(WaitlistConfirm, { url, validHours: WAITLIST_CONFIRM_HOURS }),
        });
      } catch (err) {
        console.error("waitlist confirmation email failed", err);
      }
    });
  }

  return { status: "success", message: CHECK_INBOX };
}

export type ConfirmState = { status: "idle" | "confirmed" | "invalid" | "error"; message: string };

// Tokens are 256-bit, so guessing is hopeless; this only stops someone hammering the endpoint.
const isConfirmLimited = createRateLimiter({ max: 20, windowMs: 10 * 60 * 1000 });

/**
 * Confirm a waitlist email. Runs from a button on /waitlist/confirm rather than on page load,
 * so link scanners in mail clients that open every URL can't confirm on the person's behalf.
 */
export async function confirmWaitlist(_prev: ConfirmState, formData: FormData): Promise<ConfirmState> {
  if (await isConfirmLimited()) {
    return { status: "error", message: "Too many attempts. Please try again in a few minutes." };
  }

  const token = String(formData.get("token") ?? "");
  const invalid: ConfirmState = {
    status: "invalid",
    message: "This link has expired or was already used. Join the waitlist again to get a new one.",
  };
  if (!token || token.length > 100) return invalid;

  const now = new Date();
  let rows: { email: string }[];
  try {
    rows = await db
      .update(schema.waitlist)
      .set({ confirmedAt: now, confirmTokenHash: null, confirmExpiresAt: null })
      .where(
        and(
          eq(schema.waitlist.confirmTokenHash, hashConfirmToken(token)),
          gt(schema.waitlist.confirmExpiresAt, now),
          isNull(schema.waitlist.confirmedAt),
        ),
      )
      .returning({ email: schema.waitlist.email });
  } catch (err) {
    console.error("waitlist confirm failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }

  const confirmed = rows[0];
  if (!confirmed) return invalid;

  after(async () => {
    try {
      await sendEmail({
        to: confirmed.email,
        subject: waitlistWelcomeSubject,
        react: createElement(WaitlistWelcome, { siteUrl: siteUrl() }),
      });
    } catch (err) {
      console.error("waitlist welcome email failed", err);
    }
  });

  return { status: "confirmed", message: "You're confirmed. We'll email you when your seat opens." };
}
