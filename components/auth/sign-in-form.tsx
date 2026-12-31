"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { focusRing } from "@/components/editor/ui";
import { signIn } from "@/lib/auth-client";
import { hasRole } from "@/lib/roles";
import { safeNext } from "@/lib/safe-next";
import { AuthForm, Field, Notice } from "./auth-form";

export function SignInForm() {
  const router = useRouter();
  const [notice, setNotice] = useState<{ tone: "bad" | "info"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function send(form: FormData) {
    setPending(true);
    setNotice(null);
    try {
      const { data, error } = await signIn.email({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) {
        setNotice(
          error.code === "EMAIL_NOT_VERIFIED"
            ? { tone: "info", text: "Verify your email first. We just sent you a new link. It works for 2 hours." }
            : { tone: "bad", text: signInError(error) },
        );
        return;
      }
      const role = (data?.user as { role?: string | null } | undefined)?.role;
      const next = new URLSearchParams(window.location.search).get("next");
      if (!next && hasRole(role, "admin")) {
        router.push("/admin");
      } else {
        toast.success("You're signed in.");
        router.push(safeNext(next));
      }
      router.refresh();
    } catch {
      setNotice({ tone: "bad", text: "Couldn’t reach the server. Check your connection and try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthForm
      onSend={send}
      pending={pending}
      submit="Sign in"
      notice={notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        aside={
          <Link
            href="/forgot-password"
            className={`flex min-h-11 items-end rounded-sm pb-2 text-sm text-app-soft underline underline-offset-4 hover:text-white ${focusRing}`}
          >
            Forgot password?
          </Link>
        }
      />
    </AuthForm>
  );
}

function signInError(error: { status?: number; code?: string; message?: string }) {
  if (error.status === 429) return "Too many attempts. Wait a few seconds and try again.";
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "That email and password don’t match an account.";
  return error.message ?? "Couldn’t sign in. Please try again.";
}
