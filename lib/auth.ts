import "server-only";
import { createElement } from "react";
import * as Sentry from "@sentry/nextjs";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { autoApprove } from "./approval";
import { db, schema } from "./db";
import { sendEmail } from "./email";
import VerifyEmail, { verifyEmailSubject } from "@/emails/verify-email";
import AccountExists, { accountExistsSubject } from "@/emails/account-exists";
import { env } from "./env";

/**
 * Sign-ups for an email that already has an account send it an email (see below). Allow one
 * per address per window, so repeated sign-up calls can't flood someone's inbox. In memory:
 * the app runs as a single process on Railway.
 */
const EXISTING_ACCOUNT_EMAIL_WINDOW_MS = 15 * 60 * 1000;
const existingAccountEmailSentAt = new Map<string, number>();

function mayEmailExistingAccount(email: string): boolean {
  const now = Date.now();
  for (const [key, at] of existingAccountEmailSentAt) {
    if (now - at >= EXISTING_ACCOUNT_EMAIL_WINDOW_MS) existingAccountEmailSentAt.delete(key);
  }
  if (existingAccountEmailSentAt.has(email)) return false;
  existingAccountEmailSentAt.set(email, now);
  return true;
}

/** Verification links stop working after this long (Better Auth takes seconds). */
export const VERIFICATION_LINK_HOURS = 2;

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  // Extra domains the app is served from (e.g. the *.up.railway.app domain next to a custom one).
  trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    // Anyone can sign up, but nobody can sign in until they click the link we email them,
    // which proves they own the inbox. Using Labs also needs approval (lib/approval.ts).
    requireEmailVerification: true,
    minPasswordLength: 8,
    // Signing up with an email that already has an account gets the same "check your inbox"
    // answer as a new sign-up (so the form can't reveal who has an account). Make sure the
    // inbox really gets something: a fresh link if the account was never verified, otherwise
    // a note that the account exists.
    onExistingUserSignUp: async ({ user }) => {
      if (!mayEmailExistingAccount(user.email.toLowerCase())) return;
      if (!user.emailVerified) {
        await auth.api.sendVerificationEmail({ body: { email: user.email, callbackURL: "/sign-in?from=verify" } });
        return;
      }
      await sendEmail({
        to: user.email,
        subject: accountExistsSubject,
        react: createElement(AccountExists, { name: user.name, signInUrl: `${env.BETTER_AUTH_URL}/sign-in` }),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    // Signing in while unverified sends a fresh link (the old one may have expired).
    sendOnSignIn: true,
    autoSignInAfterVerification: false,
    expiresIn: VERIFICATION_LINK_HOURS * 60 * 60,
    // The beta gate: verifying approves the account if the private auto-approve limit allows;
    // otherwise it waits for an admin. A failure here must not break verification: the account
    // just stays pending, and an admin can approve it.
    afterEmailVerification: async (verified) => {
      try {
        await autoApprove(verified.id);
      } catch (err) {
        console.error("[approval] auto-approve failed", err);
        Sentry.captureException(err, { tags: { area: "approval" } });
      }
    },
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: verifyEmailSubject,
        react: createElement(VerifyEmail, { name: user.name, url, validHours: VERIFICATION_LINK_HOURS }),
      });
    },
  },
  user: {
    // On the session, so pages can gate on it without another query. `input: false`: sign-up
    // requests can't set them; only our own code does (lib/approval.ts, the admin page).
    additionalFields: {
      access: { type: "string", required: false, defaultValue: "pending", input: false },
      approvedAt: { type: "date", required: false, input: false },
      approvedBy: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // One account per address, whatever the case it was typed in. Every new account
        // starts pending (the column's default); approval happens at verification.
        before: async (newUser) => ({ data: { ...newUser, email: newUser.email.toLowerCase() } }),
      },
    },
  },
  plugins: [
    admin(),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
