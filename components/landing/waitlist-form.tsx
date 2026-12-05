"use client";

import { useActionState, useEffect } from "react";
import { Loader2Icon, MailCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const initial: WaitlistState = { status: "idle", message: "" };

export function WaitlistForm({
  source,
  className,
}: {
  source: "hero" | "footer";
  className?: string;
}) {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  useEffect(() => {
    if (state.status === "success") toast.success(state.message);
    if (state.status === "error") toast.error(state.message);
  }, [state]);

  if (state.status === "success") {
    return (
      <div className="flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-3 text-sm text-brand-soft">
        <MailCheckIcon className="size-4 shrink-0" />
        {state.message}
      </div>
    );
  }

  return (
    <form action={action} className={cn("w-full max-w-md", className)}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`email-${source}`} className="sr-only">
          Email address
        </label>
        <Input
          id={`email-${source}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={state.status === "error" || undefined}
          className="h-11 rounded-full border-white/10 bg-white/5 px-5 text-base sm:flex-1"
        />
        <input type="hidden" name="source" value={source} />
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 opacity-0"
        />
        <Button type="submit" disabled={pending} className="h-11 rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 hover:bg-white/90">
          {pending ? <Loader2Icon className="animate-spin" /> : null}
          Join the waitlist
        </Button>
      </div>
      {state.status === "error" ? (
        <p className="mt-3 px-5 text-sm text-rose-400" role="alert">
          {state.message}
        </p>
      ) : (
        <p className="mt-3 px-5 text-xs text-muted-foreground">
          50 seats in the private beta. Confirm your email and we&rsquo;ll write when your seat opens.{" "}
          <a href="/privacy-policy" className="underline underline-offset-4 hover:text-white">
            Privacy
          </a>
        </p>
      )}
    </form>
  );
}
