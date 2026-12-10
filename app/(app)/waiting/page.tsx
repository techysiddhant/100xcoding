import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { HourglassIcon } from "lucide-react";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Waiting for approval", robots: { index: false } };

/**
 * Where accounts that aren't approved for the beta yet land. Deliberately says nothing about
 * a limit, a count or a place in line: the auto-approve limit is an admin-only setting.
 */
export default function WaitingPage() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-16 sm:px-6">
      <Suspense fallback={<div className="h-56 w-full max-w-md animate-pulse rounded-2xl bg-white/2" aria-hidden />}>
        <Waiting />
      </Suspense>
    </main>
  );
}

async function Waiting() {
  const user = await requireUser("/waiting");
  if (user.hasAccess) redirect("/dashboard");

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/2 p-8 text-center">
      <HourglassIcon className="mx-auto size-7 text-brand-soft" />
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">Your account is waiting for approval</h1>
      <p className="mt-3 text-sm leading-relaxed text-white/60">
        Thanks for signing up. We&rsquo;re letting people into the beta a few at a time. We&rsquo;ll email you at{" "}
        <span className="text-white">{user.email}</span> as soon as your account is ready.
      </p>
      <p className="mt-6 text-xs text-white/40">
        In the meantime, you can read the bug reports in the{" "}
        <Link href="/learn" className="text-brand-soft underline underline-offset-4 hover:text-white">
          labs
        </Link>
        . The editor opens once you&rsquo;re in.
      </p>
    </div>
  );
}
