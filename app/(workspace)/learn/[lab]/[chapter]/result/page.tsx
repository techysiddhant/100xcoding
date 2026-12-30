import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, Loader2Icon, XIcon } from "lucide-react";
import { TaskMeter } from "@/components/app/task-meter";
import { CodeDiff } from "@/components/editor/code-diff";
import { LocalTime } from "@/components/editor/local-time";
import type { GradedAttempt } from "@/components/editor/submissions-list";
import { TaskMark } from "@/components/editor/task-list";
import { focusRing, mainButton } from "@/components/editor/ui";
import { getChapter, getChapterParams, getChapterWhy, getLab, type ChapterFiles } from "@/lib/content";
import { Mdx } from "@/lib/content/mdx";
import type { LabRuntime } from "@/lib/content/schema";
import type { ChapterProgress } from "@/lib/course";
import { getLabProgress } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { getAttempts, type Attempt } from "@/lib/submissions";

type Props = PageProps<"/learn/[lab]/[chapter]/result">;

export async function generateStaticParams() {
  return getChapterParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lab, chapter } = await params;
  const data = await getChapter(lab, chapter);
  return { title: data ? `${data.meta.ticket}: submit result` : "Not found", robots: { index: false } };
}

/** How a graded submit went: the latest one, or `?submit=2` for an earlier one. */
export default function ResultPage({ params, searchParams }: Props) {
  return (
    <div className="min-h-dvh bg-app-ground text-app-text">
      <Suspense fallback={null}>
        <Result params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { lab: labSlug, chapter: chapterSlug } = await params;
  const [data, labData] = await Promise.all([getChapter(labSlug, chapterSlug), getLab(labSlug)]);
  if (!data || !labData) notFound();
  const { meta } = data;
  const chapterHref = `/learn/${labSlug}/${chapterSlug}`;

  const user = await requireUser(`${chapterHref}/result`);
  const progress = user.hasAccess ? await getLabProgress(user.id, labSlug) : null;
  const mine = progress?.chapters.get(chapterSlug);
  // Same rule as the editor: the chapter page explains why it's closed.
  if (!progress || !mine || mine.status === "locked") redirect(chapterHref);

  const attempts = await getAttempts(user.id, labSlug, chapterSlug);
  const wanted = (await searchParams).submit;
  const index = wanted === undefined ? attempts.findIndex((a) => a.status === "done") : attempts.length - Number(wanted);
  const attempt = attempts[index];
  // Nothing graded yet.
  if (wanted === undefined && !attempt) redirect(chapterHref);
  if (attempt?.status !== "done") notFound();
  const number = attempts.length - index;

  const complete = mine.status === "complete";
  // "Why it broke" is only sent once the chapter is complete, so it can't give the fix away.
  const why = complete ? await getChapterWhy(labSlug, chapterSlug) : null;
  // Once the lab is finished there's nothing left to go on to.
  const next = progress.complete ? undefined : labData.chapters[labData.chapters.findIndex((c) => c.slug === chapterSlug) + 1];
  const accepted = attempt.total > 0 && attempt.passed === attempt.total;
  const { title, detail } = summary({ ticket: meta.ticket, attempt, number, accepted, progress: mine, hasNext: Boolean(next), labComplete: progress.complete });

  const whySection = why ? (
    <section className="mt-8">
      <Mdx source={why} variant="result" />
    </section>
  ) : null;
  const submits = <Submits attempts={attempts} current={number} href={`${chapterHref}/result`} />;

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-4 border-b border-app-line px-5 py-2">
        <Link href={chapterHref} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-app-soft hover:text-white ${focusRing}`}>
          <ChevronLeftIcon className="size-4" /> Back to the code
        </Link>
        <p className="font-mono text-[13px] text-app-yellow">{meta.ticket}</p>
      </header>
      <main className="mx-auto max-w-[1160px] px-8 pt-12 pb-16 max-[900px]:px-5 max-[900px]:pt-8">
        <div className="flex items-end justify-between gap-x-10 gap-y-6 max-[900px]:flex-col max-[900px]:items-start">
          <div className="min-w-0">
            <p className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-[7px] text-sm font-extrabold ${accepted ? "bg-app-green text-[#06281a]" : "bg-app-coral text-[#33090c]"}`}>
              {accepted ? <CheckIcon className="size-4" strokeWidth={2.5} /> : null}
              {accepted ? "Fix accepted" : attempt.timedOut ? "Timed out" : "Not fixed yet"}
            </p>
            <h1 className="mt-[18px] text-[52px] leading-[1.04] font-bold tracking-[-0.045em] max-[900px]:text-4xl">{title}</h1>
            <p className="mt-3.5 max-w-[62ch] text-base leading-[1.6] text-app-soft">{detail}</p>
          </div>
          <Link
            href={!complete ? chapterHref : next ? `/learn/${labSlug}/${next.slug}` : `/learn/${labSlug}`}
            className={`${mainButton} min-h-[52px] shrink-0 px-[26px] text-[15px]`}
          >
            {!complete ? "Keep fixing" : next ? `Next ticket: ${next.ticket}` : "Back to the lab"} <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="mt-11 grid gap-10 min-[900px]:grid-cols-[minmax(0,1fr)_300px]">
          {accepted ? (
            <>
              <div className="min-w-0">
                <Changes files={data.files} attempt={attempt} />
                {whySection}
              </div>
              <aside>
                <h2 className="mb-1.5 text-[17px] font-bold">Hidden tests</h2>
                <ul className="text-[14.5px] leading-[1.45]">
                  {attempt.tasks.map((t) => (
                    <li key={t.id} className="flex gap-2.5 border-b border-app-line py-3">
                      <TaskMark state="pass" />
                      {t.title}
                    </li>
                  ))}
                </ul>
                {submits}
              </aside>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <h2 className="mb-3.5 text-[17px] font-bold">Hidden tests</h2>
                <ul className="grid gap-2.5">
                  {attempt.tasks.map((t) => (
                    <li key={t.id} className={`flex gap-3.5 rounded-xl px-5 py-[18px] ${t.passed ? "bg-app-card" : "bg-app-coral-box"}`}>
                      {t.passed ? (
                        <CheckIcon aria-hidden className="mt-[3px] size-[18px] shrink-0 text-app-green" strokeWidth={2.5} />
                      ) : (
                        <XIcon aria-hidden className="mt-[3px] size-[18px] shrink-0 text-app-coral" strokeWidth={2.5} />
                      )}
                      <div>
                        <p className="font-semibold">{t.title}</p>
                        <p className="mt-0.5 text-sm font-medium text-app-soft">{t.passed ? "Passed" : "Failed"}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                {whySection}
              </div>
              <aside>
                {complete ? null : <BeforeNextSubmit runtime={labData.lab.runtime} />}
                {submits}
              </aside>
            </>
          )}
        </div>
      </main>
    </>
  );
}

function summary({
  ticket,
  attempt,
  number,
  accepted,
  progress,
  hasNext,
  labComplete,
}: {
  ticket: string;
  attempt: GradedAttempt;
  number: number;
  accepted: boolean;
  progress: ChapterProgress;
  hasNext: boolean;
  labComplete: boolean;
}): { title: string; detail: string } {
  if (accepted) {
    const tasks = attempt.total === 1 ? "The task" : `All ${attempt.total} tasks`;
    return {
      title: `${ticket} is closed.`,
      detail: `${tasks} passed the hidden tests on your ${ordinal(number)} submit.${labComplete ? " You’ve finished this lab." : ""}`,
    };
  }
  const { left, solved, status } = progress;
  const outcome = solved
    ? "You fixed this ticket on another submit."
    : status === "complete"
      ? `You have no graded submits left, so you can move on. The explanation is below${hasNext ? " and the next ticket is open" : ""}.${labComplete ? " You’ve finished this lab." : ""}`
      : left === null
        ? "Submits are unlimited. Your code is saved."
        : `You have ${left} graded submit${left === 1 ? "" : "s"} left. Your code is saved.`;
  if (attempt.timedOut) {
    return {
      title: "Your code didn’t finish.",
      detail: `The hidden tests stopped waiting, so every task counts as failed. Look for a loop or a request that never ends. ${outcome}`,
    };
  }
  return { title: `${attempt.passed} of ${attempt.total} ${attempt.total === 1 ? "task passes" : "tasks pass"}.`, detail: outcome };
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const ordinal = (n: number) => ORDINALS[n - 1] ?? "latest";

function Changes({ files, attempt }: { files: ChapterFiles["files"]; attempt: GradedAttempt }) {
  const changed = Object.entries(attempt.files).filter(([path, code]) => code !== (files[path] ?? ""));
  if (changed.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-[17px] font-bold">What you changed</h2>
      <div className="grid gap-4">
        {changed.map(([path, code]) => (
          <CodeDiff key={path} path={path} before={files[path] ?? ""} after={code} />
        ))}
      </div>
    </section>
  );
}

function BeforeNextSubmit({ runtime }: { runtime: LabRuntime }) {
  return (
    <section>
      <h2 className="mb-2.5 text-[17px] font-bold">Before you submit again</h2>
      <p className="text-[15px] leading-[1.65] text-app-soft">
        Try each failed task yourself in the {runtime === "node" ? "service panel" : "preview"}, then press Run. Hidden tests only say which tasks failed, so they
        don&rsquo;t give the fix away.
      </p>
    </section>
  );
}

function Submits({ attempts, current, href }: { attempts: Attempt[]; current: number; href: string }) {
  return (
    <section className="mt-8 first:mt-0">
      <h2 className="mb-1.5 text-[17px] font-bold">Your submits</h2>
      <ol className="text-[14.5px]">
        {attempts.map((a, i) => {
          const number = attempts.length - i;
          if (a.status === "running") {
            return (
              <li key={a.id} className="flex min-h-12 items-center gap-3 border-b border-app-line">
                Submit {number}
                <span className="ml-auto flex items-center gap-2 text-[13px] text-app-violet-soft">
                  <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" /> Grading…
                </span>
              </li>
            );
          }
          return (
            <li key={a.id} className="border-b border-app-line">
              <Link
                href={`${href}?submit=${number}`}
                aria-current={number === current ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded hover:text-white ${number === current ? "font-bold" : "text-app-soft"} ${focusRing}`}
              >
                Submit {number}
                <span className="sr-only">
                  , {a.passed} of {a.total} tasks passed
                </span>
                <TaskMeter tasks={a.tasks.map((t) => t.passed)} />
                <span className="ml-auto text-right text-[13px] font-normal text-app-muted">
                  <LocalTime iso={a.submittedAt} />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
