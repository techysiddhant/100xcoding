"use client";

import { startTransition, useActionState, useEffect } from "react";
import Link from "next/link";
import { saveNewPassword, type NewPasswordState } from "@/app/actions/password-reset";
import { authButton, AuthForm, AuthTitle, Field, Notice } from "./auth-form";

const initial: NewPasswordState = { status: "idle", message: "" };

export function NewPasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(saveNewPassword, initial);
  // The form has the token now. Out of the address, it can't reach the browser's history or analytics.
  useEffect(() => window.history.replaceState(null, "", window.location.pathname), []);
  if (state.status === "expired") return <DeadLink announce />;

  return (
    <>
      <AuthTitle title="Choose a new password">
        For <strong className="text-white">{email}</strong>. You&rsquo;ll be signed out on your other devices.
      </AuthTitle>
      <AuthForm
        onSend={(data) => startTransition(() => action(data))}
        pending={pending}
        submit="Save password"
        notice={state.status === "error" && !pending ? <Notice tone="bad">{state.message}</Notice> : null}
      >
        <input type="hidden" name="token" value={token} />
        {/* So password managers update the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          hint="At least 8 characters."
        />
      </AuthForm>
    </>
  );
}

/** The address has no token: they reloaded, or came back after it was taken out. The emailed link may still work. */
export function OpenLinkAgain() {
  return (
    <>
      <AuthTitle title="Open the link again">Use the reset link in our latest email to you, or ask for a new one.</AuthTitle>
      <Link href="/forgot-password" className={authButton}>
        Get a new link
      </Link>
    </>
  );
}

export function DeadLink({ announce = false }: { announce?: boolean }) {
  return (
    <>
      <AuthTitle title="This link doesn’t work any more" announce={announce}>
        Reset links work once, for 1 hour. Ask for a new one and use the latest email.
      </AuthTitle>
      <Link href="/forgot-password" className={authButton}>
        Get a new link
      </Link>
    </>
  );
}
