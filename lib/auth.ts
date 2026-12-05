import "server-only";
import { createElement } from "react";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";
import { sendEmail } from "./email";
import VerifyEmail, { verifyEmailSubject } from "@/emails/verify-email";
import { env } from "./env";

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
    // Sign-up is open to allowlisted emails only (see the hook below), and nobody can sign
    // in until they click the link we email them, which proves they own the inbox.
    requireEmailVerification: true,
    minPasswordLength: 8,
  },
  emailVerification: {
    sendOnSignUp: true,
    // Signing in while unverified sends a fresh link (the old one may have expired).
    sendOnSignIn: true,
    autoSignInAfterVerification: false,
    expiresIn: VERIFICATION_LINK_HOURS * 60 * 60,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: verifyEmailSubject,
        react: createElement(VerifyEmail, { name: user.name, url, validHours: VERIFICATION_LINK_HOURS }),
      });
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Beta gate: only emails on the allowlist can create an account.
        before: async (newUser) => {
          const email = newUser.email.toLowerCase();
          const [allowed] = await db
            .select({ email: schema.betaAllowlist.email })
            .from(schema.betaAllowlist)
            .where(eq(schema.betaAllowlist.email, email))
            .limit(1);
          if (!allowed) {
            throw new APIError("FORBIDDEN", {
              message: "The beta is invite-only. Join the waitlist and we'll let you in.",
            });
          }
          return { data: { ...newUser, email } };
        },
      },
    },
  },
  plugins: [
    admin(),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
