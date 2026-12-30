"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import { focusRing } from "@/components/editor/ui";
import { signUp, type SignUpState } from "@/app/actions/sign-up";
import { AuthForm, authLink, authNote, AuthTitle, Field, Notice, useFreshForm } from "./auth-form";
import { CheckEmail } from "./check-email";

const initial: SignUpState = { status: "idle", message: "" };

export function SignUp() {
  const { key, again } = useFreshForm();
  return <SignUpForm key={key} again={again} />;
}

function SignUpForm({ again }: { again: () => void }) {
  const [state, action, pending] = useActionState(signUp, initial);

  if (state.status === "success") {
    return (
      <CheckEmail
        again={again}
        help="Look in spam first. If it’s not there, sign in and we’ll send a new link."
      >
        We sent a link to <strong className="text-white">{state.email}</strong>. {state.message}
      </CheckEmail>
    );
  }

  const small = `rounded-sm text-app-body underline underline-offset-4 hover:text-white ${focusRing}`;
  return (
    <>
      <AuthTitle title="Join 100xcoding">We&rsquo;ll email you a link to confirm your address.</AuthTitle>
      <AuthForm
        onSend={(data) => startTransition(() => action(data))}
        pending={pending}
        submit="Create account"
        notice={state.status === "error" && !pending ? <Notice tone="bad">{state.message}</Notice> : null}
      >
        <Field label="Name" name="name" autoComplete="name" maxLength={80} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={254} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          hint="At least 8 characters."
        />
      </AuthForm>
      <p className="mt-3.5 text-[13.5px] leading-[1.55] text-app-muted">
        By creating an account you agree to our{" "}
        <Link href="/terms" className={small}>
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy-policy" className={small}>
          Privacy Policy
        </Link>
        .
      </p>
      <p className={authNote}>
        Already have an account?{" "}
        <Link href="/sign-in" className={authLink}>
          Sign in
        </Link>
      </p>
    </>
  );
}
