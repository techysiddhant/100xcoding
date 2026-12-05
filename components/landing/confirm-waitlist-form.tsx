"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { confirmWaitlist, type ConfirmState } from "@/app/actions/waitlist";
import { Button } from "@/components/ui/button";

const initial: ConfirmState = { status: "idle", message: "" };

export function ConfirmWaitlistForm({ token: tokenFromUrl }: { token: string }) {
  const [state, action, pending] = useActionState(confirmWaitlist, initial);
  // Keep the token in memory and take it out of the address bar, so it doesn't stay in browser
  // history or reach analytics and error reports (as this page's URL or the next page's referrer).
  const [token] = useState(tokenFromUrl);
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (state.status === "confirmed") {
    return (
      <div className="rounded-xl border border-brand/30 bg-brand/10 p-5 text-sm" role="status">
        <CheckCircle2Icon className="size-5 text-brand-soft" />
        <p className="mt-3 font-medium text-white">You&rsquo;re on the list</p>
        <p className="mt-1 leading-relaxed text-white/70">{state.message}</p>
        <Link href="/#labs" className="mt-4 inline-block text-brand-soft underline-offset-4 hover:underline">
          See the labs we&rsquo;re planning
        </Link>
      </div>
    );
  }

  if (!token || state.status === "invalid") {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm" role="alert">
        <p className="font-medium text-white">This link doesn&rsquo;t work</p>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          {state.message || "The link is incomplete. Open it again from your email, or join the waitlist again."}
        </p>
        <Link href="/#waitlist" className="mt-4 inline-block text-brand-soft underline-offset-4 hover:underline">
          Join the waitlist
        </Link>
      </div>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <Button type="submit" disabled={pending} className="h-10 w-full">
        {pending ? <Loader2Icon className="animate-spin" /> : null}
        Confirm my email
      </Button>
      {state.status === "error" ? (
        <p className="mt-3 text-sm text-rose-400" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
