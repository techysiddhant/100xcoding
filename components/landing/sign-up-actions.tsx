"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Where a Sign up button sits, for analytics (no personal data). */
export type SignUpSource = "hero" | "footer" | "labs" | "react" | "v2";

/**
 * The marketing pages' call to action: Sign up (and Sign in). Nothing about limits or seats:
 * who gets in straight away is an admin-only setting.
 */
export function SignUpActions({ source, className }: { source: SignUpSource; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Link
        href="/sign-up"
        onClick={() => track("sign_up_click", { source })}
        className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90"
      >
        Join the beta
        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <Link
        href="/sign-in"
        className="rounded-xl px-4 py-3 text-sm font-medium text-white/75 ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:text-white"
      >
        Sign in
      </Link>
    </div>
  );
}
