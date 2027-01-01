import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, ChevronLeftIcon, HourglassIcon, LockIcon, TrophyIcon } from "lucide-react";
import { LabDrawing } from "@/components/app/lab-poster";
import { scoreBars, TaskMeter } from "@/components/app/task-meter";
import { focusRing, mainButton } from "@/components/editor/ui";
import { getLab, getLabs, type ChapterSummary } from "@/lib/content";
import type { Lab } from "@/lib/content/schema";
import type { ChapterProgress } from "@/lib/course";
import { getLabProgress } from "@/lib/progress";
import { hasStarted, nextTicket, posterOf, type LabQueue } from "@/lib/queue";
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
    <Suspense fallback={<main className="flex-1" aria-busy />}>
      <LabContent params={params} />
    </Suspense>
  );
}

async function LabContent({ params }: { params: PageProps<"/learn/[lab]">["params"] }) {
  const data = await getLab((await params).lab);
  if (!data) notFound();
  const { lab, chapters } = data;
  const { title, colour } = posterOf(lab);
  // As on the cover, the last of several words is yellow.
  const words = title.split(/\s+/);
  const last = words.length > 1 ? words.pop() : null;

  return (
    <main className="flex-1">
      <section style={{ backgroundColor: colour }}>
        <div className="mx-auto flex max-w-[1240px] items-center gap-10 px-8 py-11 max-[900px]:px-4 max-[900px]:py-6">
          <div className="min-w-0 flex-1">
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold text-white outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-white"
            >
              <ChevronLeftIcon className="size-4" /> All labs
            </Link>
            <h1 className="mt-2 font-display text-[84px] leading-none text-[#f5efe4] uppercase max-[900px]:text-6xl">
              {words.join(" ")} {last ? <span className="text-app-yellow">{last}</span> : null}
            </h1>
            <p className="mt-[18px] max-w-[56ch] text-[16.5px] leading-[1.6] text-white/90">{lab.description}</p>
            <p className="mt-6 flex flex-wrap gap-x-7 gap-y-2.5 text-[15px] font-bold text-white">
              <Suspense fallback={<span>{chapters.length} tickets</span>}>
                <Count lab={lab} chapters={chapters} />
              </Suspense>
              <span>{lab.level}</span>
              {lab.runtime === "node" ? <span>Graded on real Node.js</span> : null}
            </p>
          </div>
          <LabDrawing lab={lab} className="w-[300px] shrink-0 max-[900px]:hidden" />
        </div>
      </section>
      <div className="mx-auto max-w-[1240px] px-8 pt-10 pb-16 max-[900px]:px-4 max-[900px]:pt-7">
        <Suspense fallback={<Queue queue={{ lab, chapters, progress: null }} loading />}>
          <MyQueue lab={lab} chapters={chapters} />
        </Suspense>
      </div>
    </main>
  );
}

type LabProps = { lab: Lab; chapters: ChapterSummary[] };

async function getMyQueue({ lab, chapters }: LabProps) {
  const user = await getCurrentUser();
  const queue: LabQueue = { lab, chapters, progress: user ? await getLabProgress(user.id, lab.slug) : null };
  return { user, queue };
}

const solvedCount = ({ progress }: LabQueue) => [...(progress?.chapters.values() ?? [])].filter((c) => c.solved).length;

async function Count(props: LabProps) {
  const { queue } = await getMyQueue(props);
  const total = props.chapters.length;
  return <span>{hasStarted(queue) ? `${solvedCount(queue)} of ${total} solved` : `${total} tickets`}</span>;
}

async function MyQueue(props: LabProps) {
  const { user, queue } = await getMyQueue(props);
  return (
    <>
      {user && !user.hasAccess ? (
        <Notice icon={<HourglassIcon className="size-5 text-app-violet-soft" />} title="Your account is waiting for approval">
          You can read each bug report now. The editor opens once you&rsquo;re in, and we&rsquo;ll email you.
        </Notice>
      ) : queue.progress?.complete ? (
        <Notice icon={<TrophyIcon className="size-5 text-app-yellow" />} title="Lab complete">
          You finished all {queue.chapters.length} tickets, {solvedCount(queue)} with every task passing. You can still open any of them
          and read why it broke.
        </Notice>
      ) : null}
      <Queue queue={queue} />
    </>
  );
}

function Notice({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-9 flex gap-4 rounded-2xl border border-app-line-strong bg-app-card px-[26px] py-5 max-[900px]:px-5">
      <span aria-hidden className="mt-0.5 shrink-0">
        {icon}
      </span>
      <div>
        <p className="font-bold">{title}</p>
        <p className="mt-1 text-[14.5px] leading-normal text-app-soft">{children}</p>
      </div>
    </div>
  );
}

// One link per card, stretched over all of it.
const stretched = "after:absolute after:inset-0 after:rounded-2xl";

/** Every ticket as a card; the one to work on stands out. `loading` leaves out where the learner is. */
function Queue({ queue, loading = false }: { queue: LabQueue; loading?: boolean }) {
  const next = loading ? null : nextTicket(queue);
  return (
    <>
      <h2 className="mb-[18px] text-xl font-bold">The queue</h2>
      <ol className="grid gap-2.5">
        {queue.chapters.map((c) => {
          const p = queue.progress?.chapters.get(c.slug);
          const isNext = c.slug === next?.slug;
          const locked = !loading && !isNext && (p ? p.status === "locked" : true);
          const href = `/learn/${c.labSlug}/${c.slug}`;
          return (
            <li
              key={c.slug}
              className={`relative flex flex-wrap items-center gap-x-7 gap-y-3 rounded-2xl border px-[26px] py-[22px] max-[900px]:px-5 ${isNext ? "border-[#6b52b8] bg-[#1d1b29]" : "border-app-card bg-app-card hover:border-app-line-strong"}`}
            >
              <p id={`ticket-${c.slug}`} className={`w-24 font-mono text-[13px] ${isNext ? "text-app-yellow" : "text-app-muted"}`}>{c.ticket}</p>
              <div className="min-w-0 flex-[999_1_380px] max-[900px]:basis-full">
                <h3 className={`text-lg leading-snug font-bold tracking-[-0.015em] ${locked ? "text-app-soft" : "text-white"}`}>
                  {isNext ? (
                    c.title
                  ) : (
                    <Link
                      href={href}
                      className={`${stretched} outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-app-violet-soft`}
                    >
                      {c.title}
                    </Link>
                  )}
                </h3>
                <p className="mt-[5px] max-w-[72ch] text-[14.5px] leading-normal text-app-muted">{c.summary}</p>
                <p className="mt-[9px] text-[13px] text-app-muted">{c.topics.join(", ")}</p>
              </div>
              {isNext ? (
                <Link href={href} aria-describedby={`ticket-${c.slug}`} className={`${mainButton} ${stretched} ${focusRing}`}>
                  {p?.used || p?.running ? "Continue" : "Start"} <ArrowRightIcon className="size-4" />
                </Link>
              ) : loading ? null : (
                <Status progress={p} locked={locked} />
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Status({ progress, locked }: { progress: ChapterProgress | undefined; locked: boolean }) {
  if (locked) {
    return (
      <p className="flex items-center gap-2 text-[13.5px] text-app-muted">
        <LockIcon aria-hidden className="size-3.5" /> Finish the one before
      </p>
    );
  }
  if (progress?.running) return <p className="text-[13.5px] text-app-soft">Grading…</p>;
  if (!progress?.best) return <p className="text-[13.5px] text-app-soft">Open</p>;
  const { best, solved } = progress;
  return (
    <p className="flex items-center gap-2.5 text-[13.5px] text-app-soft">
      <TaskMeter tasks={scoreBars(best)} />
      {solved ? "Solved" : `${best.passed} of ${best.total} tasks`}
    </p>
  );
}
