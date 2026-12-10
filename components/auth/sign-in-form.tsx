"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { hasRole } from "@/lib/roles";
import { safeNext } from "@/lib/safe-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const fromVerify = params.get("from") === "verify";
  const linkError = params.get("error");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const { data, error } = await signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) {
        if (error.code === "EMAIL_NOT_VERIFIED") {
          setNotice("Verify your email first. We just sent you a new link, valid for 2 hours.");
        } else {
          setError(error.message ?? "Couldn't sign in.");
        }
        return;
      }
      const role = (data?.user as { role?: string | null } | undefined)?.role;
      const next = params.get("next");
      if (!next && hasRole(role, "admin")) {
        router.push("/admin");
      } else {
        toast.success("You're signed in.");
        router.push(safeNext(next));
      }
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {fromVerify && !linkError ? (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300" role="status">
          Email verified. Sign in to continue.
        </p>
      ) : null}
      {linkError ? (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200" role="alert">
          {linkError === "TOKEN_EXPIRED"
            ? "That verification link has expired."
            : "That verification link isn't valid."}{" "}
          Sign in and we&rsquo;ll send you a new one.
        </p>
      ) : null}
      {notice ? (
        <p className="rounded-lg border border-brand/30 bg-brand/10 px-3 py-2 text-sm text-brand-soft" role="status">
          {notice}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {error ? (
        <p className="text-sm text-rose-400" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="h-10 w-full">
        {pending ? <Loader2Icon className="animate-spin" /> : null}
        Sign in
      </Button>
    </form>
  );
}
