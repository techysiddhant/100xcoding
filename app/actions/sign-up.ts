"use server";

import { headers } from "next/headers";
import { and, eq, lt } from "drizzle-orm";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { auth, VERIFICATION_LINK_HOURS } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { createRateLimiter } from "@/lib/rate-limit";

export type SignUpState = {
  status: "idle" | "success" | "error";
  message: string;
  email?: string;
};

// 5 attempts per 15 minutes per IP.
const isLimited = createRateLimiter({ max: 5, windowMs: 15 * 60 * 1000 });

const input = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(128, "Use at most 128 characters"),
});

export async function signUp(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  if (await isLimited()) {
    return { status: "error", message: "Too many attempts. Please try again in a few minutes." };
  }

  const parsed = input.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const { name, email, password } = parsed.data;

  // An unverified account whose link has expired can't be finished by anyone, and it may
  // have been made by someone who doesn't own the inbox. Free the address so its real
  // owner can sign up.
  const expiredBefore = new Date(Date.now() - VERIFICATION_LINK_HOURS * 60 * 60 * 1000);
  await db
    .delete(schema.user)
    .where(
      and(
        eq(schema.user.email, email),
        eq(schema.user.emailVerified, false),
        lt(schema.user.createdAt, expiredBefore),
      ),
    );

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: "/sign-in?from=verify" },
      headers: await headers(),
    });
  } catch (err) {
    if (err instanceof APIError) {
      return { status: "error", message: err.body?.message ?? "Couldn't create your account." };
    }
    console.error("sign-up failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }

  // Same answer whether or not the address already had an account, so this form can't be
  // used to find out who signed up.
  return {
    status: "success",
    email,
    message: `Open it to continue. Verification links stay valid for ${VERIFICATION_LINK_HOURS} hours.`,
  };
}
