import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, HourglassIcon, LockIcon, TrophyIcon } from "lucide-react";
import { ChapterStatus } from "@/components/app/chapter-status";
import { getLab, getLabs, type ChapterSummary } from "@/lib/content";
import type { Lab } from "@/lib/content/schema";
import { getLabProgress, type LabProgress } from "@/lib/progress";
import { getCurrentUser } from "@/lib/session";

export async function generateStaticParams() {
  return (await getLabs()).map((l) => ({ lab: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[lab]">): Promise<Metadata> {
  const data = await getLab((await params).lab);
  return { title: data ? data.lab.title : "Not found", robots: { index: false } };
}

export default function LabPage({ params }: PageProps<"/learn/[lab]">) {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6" aria-busy />}>
      <LabContent params={params} />
    </Suspense>
  );
}

async function LabContent({ params }: { params: PageProps<"/learn/[lab]">["params"] }) {
  const data = await getLab((await params).lab);
  if (!data) notFound();
  const { lab, chapters } = data;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <Link href="/learn" className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white">
        <ChevronLeftIcon className="size-3.5" /> All labs
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-medium text-brand-soft">{lab.level}</span>
        <span className="text-white/50">
          {chapters.length} chapters · one bug each
        </span>
      </div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">{lab.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">{lab.description}</p>

      <Suspense fallback={<Chapters lab={lab} chapters={chapters} progress={null} />}>
        <Progressed lab={lab} chapters={chapters} />
      </Suspense>
    </main>
  );
}

async function Progressed({ lab, chapters }: { lab: Lab; chapters: ChapterSummary[] }) {
  const user = await getCurrentUser();
  const progress = user ? await getLabProgress(user.id, lab.slug) : null;
  return <Chapters lab={lab} chapters={chapters} progress={progress} waiting={user !== null && !user.hasAccess} />;
}

function Chapters({
  lab,
  chapters,
  progress,
  waiting = false,
}: {
  lab: Lab;
  chapters: ChapterSummary[];
  progress: LabProgress | null;
  /** Signed in, but the account isn't approved yet: the bug reports can be read, not solved. */
  waiting?: boolean;
}) {
  const href = (c: ChapterSummary) => `/learn/${lab.slug}/${c.slug}`;
  const next = chapters.find((c) => c.slug === progress?.next) ?? (progress ? null : chapters[0]);
  const completed = progress?.completed ?? 0;

  return (
    <>
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/2 p-5">
        {waiting ? (
          <div className="flex flex-wrap items-center gap-3">
            <HourglassIcon className="size-5 shrink-0 text-brand-soft" />
            <p className="text-sm text-white/70">
              Your account is waiting for approval. You can read each chapter&rsquo;s bug report now; the editor opens once
              you&rsquo;re in, and we&rsquo;ll email you.
            </p>
          </div>
        ) : progress?.complete ? (
          <div className="flex flex-wrap items-center gap-3">
            <TrophyIcon className="size-6 text-amber-300" />
            <div>
              <p className="font-semibold text-white">Lab complete</p>
              <p className="text-sm text-white/60">
                You finished all {chapters.length} chapters
                {` · ${[...progress.chapters.values()].filter((c) => c.solved).length} solved with every task passing`}.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <div className="min-w-48 flex-1">
              <p className="text-sm text-white">
                {progress ? (
                  <>
                    <span className="font-semibold">{completed}</span> of {chapters.length} chapters complete
                  </>
                ) : (
                  "Start with chapter 1. Each chapter unlocks the next."
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(completed / chapters.length) * 100}%` }} />
              </div>
            </div>
            {next ? (
              <Link
                href={href(next)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
              >
                {completed === 0 ? "Start chapter 1" : `Continue: chapter ${next.order}`} <ArrowRightIcon className="size-4" />
              </Link>
            ) : null}
          </div>
        )}
      </div>

      <ol className="relative mt-8 space-y-3" aria-label="Chapters">
        {/* The path between chapter numbers. */}
        <span aria-hidden className="absolute top-6 bottom-6 left-5 w-px bg-white/10" />
        {chapters.map((c) => {
          const p = progress?.chapters.get(c.slug);
          const locked = progress ? p?.status === "locked" : c.order !== 1;
          const complete = p?.status === "complete";
          return (
            <li key={c.slug} className="relative flex gap-4">
              <span
                className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold ring-1 ${
                  complete
                    ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/40"
                    : locked
                      ? "bg-zinc-900 text-white/30 ring-white/10"
                      : "bg-brand/20 text-brand-soft ring-brand/50"
                }`}
              >
                {complete ? <CheckIcon className="size-4" /> : locked ? <LockIcon className="size-3.5" /> : c.order}
              </span>
              <Link
                href={href(c)}
                className={`block min-w-0 flex-1 rounded-xl border p-4 transition-colors ${
                  locked ? "border-white/5 opacity-60 hover:opacity-80" : "border-white/10 hover:border-white/20 hover:bg-white/3"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-white/50">
                    Chapter {c.order} · <span className="font-mono">{c.ticket}</span>
                  </span>
                  {progress ? <ChapterStatus progress={p} /> : null}
                </div>
                <p className="mt-1 font-semibold text-white">{c.title}</p>
                <p className="mt-1 text-sm text-white/60">{c.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.topics.map((t) => (
                    <span key={t} className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/60">
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
