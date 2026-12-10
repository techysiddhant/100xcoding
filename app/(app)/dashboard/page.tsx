import { Suspense } from "react";
import type { Metadata } from "next";
import { LabCard } from "@/components/app/lab-card";
import { getLab, getLabs } from "@/lib/content";
import { getLabProgress } from "@/lib/progress";
import { requireApprovedUser } from "@/lib/session";
import { feedbackUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

async function Dashboard() {
  const user = await requireApprovedUser("/dashboard");
  const labs = (await Promise.all((await getLabs()).map((l) => getLab(l.slug)))).filter((d) => d !== null);
  const progress = await Promise.all(labs.map((d) => getLabProgress(user.id, d.lab.slug)));
  const firstName = user.name.split(/\s+/)[0] || "there";

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-white">Welcome, {firstName}</h1>
      <p className="mt-2 text-sm text-white/60">
        Pick up where you left off. Each chapter is a real bug report: read it, fix it, run your code, then submit.
      </p>
      <p className="mt-1 text-sm text-white/50">
        You&rsquo;re in the beta. Something broken or confusing?{" "}
        <a href={feedbackUrl} className="text-brand-soft underline underline-offset-4 hover:text-white">
          Send feedback
        </a>
        .
      </p>

      <h2 className="mt-10 text-sm font-medium tracking-wide text-white/50 uppercase">Your labs</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {labs.map((d, i) => (
          <LabCard key={d.lab.slug} lab={d.lab} chapters={d.chapters} progress={progress[i]} />
        ))}
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      <div className="h-8 w-56 rounded bg-white/5" />
      <div className="h-4 w-96 max-w-full rounded bg-white/5" />
      <div className="mt-10 h-72 rounded-2xl bg-white/5" />
    </div>
  );
}
