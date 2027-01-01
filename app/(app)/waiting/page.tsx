import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MailCheckIcon } from "lucide-react";
import { focusRing } from "@/components/editor/ui";
import { getLabQueues } from "@/lib/progress";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Waiting for approval", robots: { index: false } };

/**
 * Where accounts that aren't approved for the beta yet land. Deliberately says nothing about
 * a limit, a count or a place in line: the auto-approve limit is an admin-only setting.
 */
export default function WaitingPage() {
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-8 pt-[72px] pb-16 max-[900px]:px-4 max-[900px]:pt-10">
      <Suspense fallback={<div className="h-80 max-w-xl animate-pulse rounded-2xl bg-app-card motion-reduce:animate-none" aria-hidden />}>
        <Waiting />
      </Suspense>
    </main>
  );
}

async function Waiting() {
  const user = await requireUser("/waiting");
  if (user.hasAccess) redirect("/dashboard");
  const [first] = await getLabQueues(null);

  return (
    <div className="grid grid-cols-[1fr_1.2fr] gap-x-[72px] gap-y-12 max-[900px]:grid-cols-1">
      <section>
        <p className="inline-flex items-center gap-2 rounded-lg bg-app-yellow px-3.5 py-1.5 text-sm font-extrabold text-[#231b00]">
          <MailCheckIcon aria-hidden className="size-4" /> Email confirmed
        </p>
        <h1 className="mt-[22px] text-5xl leading-[1.08] font-bold tracking-[-0.04em] text-balance max-[900px]:text-4xl">
          You&rsquo;re signed up. We&rsquo;ll let you in soon.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-app-soft">
          We&rsquo;re opening the beta a few people at a time. We&rsquo;ll email{" "}
          <strong className="wrap-anywhere text-white">{user.email}</strong> as soon as your account is ready. There&rsquo;s
          nothing else to do.
        </p>
      </section>
      {first ? (
        <section className="min-w-0">
          <h2 className="text-xl font-bold">Get a head start</h2>
          <p className="mt-1.5 mb-[18px] text-[15px] leading-[1.55] text-app-soft">
            You can read every bug report now. The editor opens once you&rsquo;re in.
          </p>
          <ol className="border-b border-app-line">
            {first.chapters.map((c) => (
              <li key={c.slug} className="border-t border-app-line">
                <Link
                  href={`/learn/${first.lab.slug}/${c.slug}`}
                  className={`flex min-h-11 items-center gap-4 px-1 py-3.5 hover:bg-app-card ${focusRing}`}
                >
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="w-[100px] font-mono text-[12.5px] text-app-muted">{c.ticket}</span>
                    <span className="min-w-0 flex-[1_1_220px] text-[15px] font-semibold">{c.title}</span>
                  </span>
                  <span className="text-[13.5px] font-semibold text-app-violet-soft">Read</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
