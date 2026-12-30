"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset, type ResetRequestState } from "@/app/actions/password-reset";
import { AuthForm, authLink, authNote, AuthTitle, Field, Notice, useFreshForm } from "./auth-form";
import { CheckEmail } from "./check-email";

const initial: ResetRequestState = { status: "idle", message: "" };

export function ForgotPassword() {
  const { key, again } = useFreshForm();
  return <ForgotPasswordForm key={key} again={again} />;
}

function ForgotPasswordForm({ again }: { again: () => void }) {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);

  if (state.status === "sent") {
    return (
      <CheckEmail again={again} help="Look in spam first, and check it’s the email you signed up with.">
        If <strong className="text-white">{state.email}</strong> has an account, we&rsquo;ve sent it a link to choose a new
        password. {state.message}
      </CheckEmail>
    );
  }

  return (
    <>
      <AuthTitle title="Reset your password">If your email has an account, we&rsquo;ll send a link to choose a new password.</AuthTitle>
      <AuthForm
        onSend={(data) => startTransition(() => action(data))}
        pending={pending}
        submit="Send the link"
        notice={state.status === "error" && !pending ? <Notice tone="bad">{state.message}</Notice> : null}
      >
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={254} />
      </AuthForm>
      <p className={authNote}>
        Remembered it?{" "}
        <Link href="/sign-in" className={authLink}>
          Sign in
        </Link>
      </p>
    </>
  );
}
