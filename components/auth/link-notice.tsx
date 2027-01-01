"use client";

import { useSearchParams } from "next/navigation";
import { Notice } from "./auth-form";

/** On the sign-in page: how the link that brought someone here went. */
export function LinkNotice() {
  const params = useSearchParams();
  const error = params.get("error");
  const from = params.get("from");
  const notice = error ? (
    <Notice tone="warn">
      {error === "TOKEN_EXPIRED" ? "That verification link has expired." : "That verification link isn’t valid."} Sign in and
      we&rsquo;ll send you a new one.
    </Notice>
  ) : from === "verify" ? (
    <Notice tone="good">Email verified. Sign in to continue.</Notice>
  ) : from === "reset" ? (
    <Notice tone="good">Password saved. Sign in with your new password.</Notice>
  ) : null;
  return notice ? <div className="mb-5">{notice}</div> : null;
}
