import { Suspense } from "react";
import type { Metadata } from "next";
import { LabCard } from "@/components/app/lab-card";
import { getLab, getLabs } from "@/lib/content";
import { getLabProgress } from "@/lib/progress";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Labs", robots: { index: false } };

export default function LabsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-wide text-brand-soft uppercase">Labs</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Short courses of real bugs</h1>
      <p className="mt-2 max-w-2xl text-sm text-white/60">
        Each lab is a set of chapters, one production bug each. Read the bug report, fix it in the browser, run your code
        as often as you like, then submit to be graded by hidden tests.
      </p>
      <Suspense fallback={<div className="mt-8 h-72 animate-pulse rounded-2xl bg-white/5" />}>
        <Labs />
      </Suspense>
    </main>
  );
}

async function Labs() {
  const user = await getCurrentUser();
  const labs = (await Promise.all((await getLabs()).map((l) => getLab(l.slug)))).filter((d) => d !== null);
  const progress = await Promise.all(labs.map((d) => (user ? getLabProgress(user.id, d.lab.slug) : null)));
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {labs.map((d, i) => (
        <LabCard key={d.lab.slug} lab={d.lab} chapters={d.chapters} progress={progress[i]} />
      ))}
    </div>
  );
}
