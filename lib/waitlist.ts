import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** How long a waitlist confirmation link works. Matches the account verification link. */
export const WAITLIST_CONFIRM_HOURS = 2;

/** Minimum gap before the same address can be sent another confirmation link. */
export const WAITLIST_RESEND_MINUTES = 5;

/** A fresh one-time token. Only the hash is stored; the raw token goes in the email link. */
export function newConfirmToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashConfirmToken(token) };
}

export function hashConfirmToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
