import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, ChevronLeftIcon, HourglassIcon, LockIcon } from "lucide-react";
import { ChapterWorkspace } from "@/components/editor/chapter-workspace";
import { getChapter, getChapterWhy, getLab, getLabs, type ChapterFiles, type ChapterSummary } from "@/lib/content";
import { Mdx } from "@/lib/content/mdx";
import { getLabProgress, type LabProgress } from "@/lib/progress";
import { getCurrentUser, requireUser } from "@/lib/session";
import { getAttempts } from "@/lib/submissions";

export async function generateStaticParams() {
  const labs = await Promise.all((await getLabs()).map((l) => getLab(l.slug)));
  return labs.flatMap((d) => d?.chapters.map((c) => ({ lab: c.labSlug, chapter: c.slug })) ?? []);
}

export async function generateMetadata({ params }: PageProps<"/learn/[lab]/[chapter]">): Promise<Metadata> {
  const { lab, chapter } = await params;
  const data = await getChapter(lab, chapter);
  return { title: data ? `Chapter ${data.meta.order}: ${data.meta.title}` : "Not found", robots: { index: false } };
}

export default function ChapterPage({ params }: PageProps<"/learn/[lab]/[chapter]">) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ChapterContent params={params} />
    </Suspense>
  );
}

async function ChapterContent({ params }: { params: PageProps<"/learn/[lab]/[chapter]">["params"] }) {
  const { lab: labSlug, chapter: chapterSlug } = await params;
  const [data, labData] = await Promise.all([getChapter(labSlug, chapterSlug), getLab(labSlug)]);
  if (!data || !labData) notFound();
  const { meta } = data;
  const { lab, chapters } = labData;
  const index = chapters.findIndex((c) => c.slug === meta.slug);
  const prev = chapters[index - 1] ?? null;
  const next = chapters[index + 1] ?? null;

  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 lg:h-[calc(100dvh-3.5rem-1px)] lg:flex-none lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col overflow-y-auto border-b border-white/10 lg:border-r lg:border-b-0">
        <div className="flex-1 px-5 py-6">
          <Link href={`/learn/${lab.slug}`} className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white">
            <ChevronLeftIcon className="size-3.5" /> {lab.title}
          </Link>
          <Suspense fallback={<Stepper chapters={chapters} current={meta.slug} progress={null} />}>
            <ProgressedStepper labSlug={lab.slug} chapters={chapters} current={meta.slug} />
          </Suspense>
          <p className="mt-4 text-xs text-white/50">
            Chapter {meta.order} of {chapters.length} · <span className="font-mono text-brand-soft">{meta.ticket}</span>
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-white">{meta.title}</h1>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {meta.topics.map((t) => (
              <span key={t} className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/60">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-4">
            <Mdx source={data.ticket} />
          </div>
          <Suspense fallback={null}>
            <WhyItBroke labSlug={lab.slug} chapterSlug={meta.slug} />
          </Suspense>
        </div>
        <nav aria-label="Chapters" className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs">
          {prev ? (
            <Link href={`/learn/${lab.slug}/${prev.slug}`} className="inline-flex items-center gap-1 text-white/60 hover:text-white">
              <ArrowLeftIcon className="size-3.5" /> Chapter {prev.order}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/learn/${lab.slug}/${next.slug}`} className="inline-flex items-center gap-1 text-white/60 hover:text-white">
              Chapter {next.order} <ArrowRightIcon className="size-3.5" />
            </Link>
          ) : null}
        </nav>
      </aside>
      <section className="min-h-160 min-w-0 lg:min-h-0">
        <Suspense fallback={<WorkspaceSkeleton />}>
          <Workspace data={data} chapters={chapters} next={next} />
        </Suspense>
      </section>
    </main>
  );
}

async function ProgressedStepper({ labSlug, chapters, current }: { labSlug: string; chapters: ChapterSummary[]; current: string }) {
  const user = await getCurrentUser();
  const progress = user ? await getLabProgress(user.id, labSlug) : null;
  return <Stepper chapters={chapters} current={current} progress={progress} />;
}

/** One segment per chapter: done, open, locked, and which one you're on. */
function Stepper({ chapters, current, progress }: { chapters: ChapterSummary[]; current: string; progress: LabProgress | null }) {
  return (
    <ol className="mt-5 flex gap-1.5" aria-label="Lab progress">
      {chapters.map((c) => {
        const status = progress?.chapters.get(c.slug)?.status;
        const here = c.slug === current;
        return (
          <li key={c.slug} className="flex-1">
            <Link
              href={`/learn/${c.labSlug}/${c.slug}`}
              title={`Chapter ${c.order}: ${c.title}`}
              aria-current={here ? "step" : undefined}
              className={`block h-1.5 rounded-full ${
                status === "complete" ? "bg-emerald-400" : here ? "bg-brand" : status === "open" ? "bg-brand/40" : "bg-white/10"
              } ${here ? "ring-2 ring-brand/40 ring-offset-2 ring-offset-zinc-950" : ""}`}
            >
              <span className="sr-only">
                Chapter {c.order}
                {status ? ` (${status})` : ""}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

async function Workspace({ data, chapters, next }: { data: ChapterFiles; chapters: ChapterSummary[]; next: ChapterSummary | null }) {
  const { meta } = data;
  const user = await requireUser(`/learn/${meta.labSlug}/${meta.slug}`);
  // Waiting for approval: they may read the bug report on the left, but not open the editor.
  if (!user.hasAccess) return <WaitingForApproval />;
  const [progress, attempts] = await Promise.all([getLabProgress(user.id, meta.labSlug), getAttempts(user.id, meta.labSlug, meta.slug)]);
  const mine = progress?.chapters.get(meta.slug);
  if (!progress || !mine) notFound();

  if (mine.status === "locked") {
    const blocker = chapters.find((c) => progress.chapters.get(c.slug)?.status === "open");
    return (
      <div className="grid h-full min-h-160 place-items-center p-6 lg:min-h-0">
        <div className="max-w-sm text-center">
          <LockIcon className="mx-auto size-6 text-white/40" />
          <h2 className="mt-3 text-lg font-semibold text-white">This chapter is locked</h2>
          <p className="mt-2 text-sm text-white/60">
            Chapters open in order. Read the bug report on the left, then finish
            {blocker ? ` chapter ${blocker.order}` : " the earlier chapters"} to unlock it.
          </p>
          {blocker ? (
            <Link
              href={`/learn/${blocker.labSlug}/${blocker.slug}`}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
            >
              Go to chapter {blocker.order} <ArrowRightIcon className="size-4" />
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <ChapterWorkspace
      userId={user.id}
      meta={meta}
      files={data.files}
      tests={data.tests}
      attempts={attempts}
      progress={mine}
      next={next ? { href: `/learn/${next.labSlug}/${next.slug}`, label: `Next: chapter ${next.order}` } : null}
      labHref={`/learn/${meta.labSlug}`}
      labComplete={progress.complete}
    />
  );
}

/** "Why it broke": only once the chapter is complete, so it can't give the fix away. */
async function WhyItBroke({ labSlug, chapterSlug }: { labSlug: string; chapterSlug: string }) {
  const user = await getCurrentUser();
  const progress = user ? await getLabProgress(user.id, labSlug) : null;
  if (progress?.chapters.get(chapterSlug)?.status !== "complete") {
    return (
      <p className="mt-8 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-xs text-white/50">
        <LockIcon className="size-3.5 shrink-0" /> &ldquo;Why it broke&rdquo; opens when you complete this chapter.
      </p>
    );
  }
  const why = await getChapterWhy(labSlug, chapterSlug);
  if (!why) return null;
  return (
    <section className="mt-8 border-t border-white/10 pt-2" aria-label="Why it broke">
      <Mdx source={why} />
    </section>
  );
}

function WaitingForApproval() {
  return (
    <div className="grid h-full min-h-160 place-items-center p-6 lg:min-h-0">
      <div className="max-w-sm text-center">
        <HourglassIcon className="mx-auto size-6 text-brand-soft" />
        <h2 className="mt-3 text-lg font-semibold text-white">Your account is waiting for approval</h2>
        <p className="mt-2 text-sm text-white/60">
          Read the bug report on the left. The editor and tests open once your account is approved; we&rsquo;ll email
          you when it is.
        </p>
      </div>
    </div>
  );
}

function WorkspaceSkeleton() {
  return <div className="h-full min-h-160 flex-1 animate-pulse bg-white/2 lg:min-h-0" aria-hidden />;
}
