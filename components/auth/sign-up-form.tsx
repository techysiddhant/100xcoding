"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2Icon, MailCheckIcon } from "lucide-react";
import { signUp, type SignUpState } from "@/app/actions/sign-up";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: SignUpState = { status: "idle", message: "" };

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-brand/30 bg-brand/10 p-5 text-sm" role="status">
        <MailCheckIcon className="size-5 text-brand-soft" />
        <p className="mt-3 font-medium text-white">Verify your email</p>
        <p className="mt-1 leading-relaxed text-white/70">
          If <span className="text-white">{state.email}</span> is invited, we&rsquo;ve sent it a
          verification link. {state.message}
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          Nothing arrived? Check spam, or sign in later to get a fresh link. Not invited yet?{" "}
          <Link href="/#waitlist" className="text-brand-soft underline-offset-4 hover:underline">
            Join the waitlist
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" autoComplete="name" required maxLength={80} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Invited email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
        />
        <p className="text-xs text-muted-foreground">At least 8 characters.</p>
      </div>
      {state.status === "error" ? (
        <p className="text-sm text-rose-400" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="h-10 w-full">
        {pending ? <Loader2Icon className="animate-spin" /> : null}
        Create account
      </Button>
      <p className="text-xs text-muted-foreground">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="text-brand-soft underline-offset-4 hover:underline">Terms</Link> and{" "}
        <Link href="/privacy-policy" className="text-brand-soft underline-offset-4 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
