"use server";

import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { emailInput, passwordInput } from "@/lib/account-input";
import { auth, RESET_LINK_HOURS } from "@/lib/auth";
import { createRateLimiter } from "@/lib/rate-limit";

export type ResetRequestState = { status: "idle" | "sent" | "error"; message: string; email?: string };
export type NewPasswordState = { status: "idle" | "expired" | "error"; message: string };

const WINDOW_MS = 15 * 60 * 1000;
const isRequestLimited = createRateLimiter({ max: 5, windowMs: WINDOW_MS });
const isSaveLimited = createRateLimiter({ max: 10, windowMs: WINDOW_MS });
const TOO_MANY = "Too many attempts. Please try again in a few minutes.";

/** Email a reset link. Answers the same whether or not the address has an account. */
export async function requestPasswordReset(_prev: ResetRequestState, formData: FormData): Promise<ResetRequestState> {
  if (await isRequestLimited()) return { status: "error", message: TOO_MANY };
  const email = emailInput.safeParse(formData.get("email"));
  if (!email.success) return { status: "error", message: "Enter a valid email address" };
  try {
    await auth.api.requestPasswordReset({ body: { email: email.data } });
  } catch (err) {
    console.error("password reset request failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
  return {
    status: "sent",
    email: email.data,
    message: `It works for ${RESET_LINK_HOURS} hour${RESET_LINK_HOURS === 1 ? "" : "s"}.`,
  };
}

/** Save the new password. Uses the link up and signs the account out everywhere. */
export async function saveNewPassword(_prev: NewPasswordState, formData: FormData): Promise<NewPasswordState> {
  if (await isSaveLimited()) return { status: "error", message: TOO_MANY };
  const password = passwordInput.safeParse(formData.get("password"));
  if (!password.success) return { status: "error", message: password.error.issues[0]?.message ?? "Choose another password" };
  try {
    await auth.api.resetPassword({ body: { newPassword: password.data, token: String(formData.get("token") ?? "") } });
  } catch (err) {
    if (err instanceof APIError && err.statusCode < 500) return { status: "expired", message: "" };
    console.error("saving a new password failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
  redirect("/sign-in?from=reset");
}
