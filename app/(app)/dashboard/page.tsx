import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { LabPoster } from "@/components/app/lab-poster";
import { scoreBars, TaskMeter } from "@/components/app/task-meter";
import { TicketQueue } from "@/components/app/ticket-queue";
import { LocalDay } from "@/components/editor/local-time";
import { focusRing, mainButton } from "@/components/editor/ui";
import { getChapter, type ChapterSummary } from "@/lib/content";
import { getLabQueues } from "@/lib/progress";
import { currentLab, hasStarted, nextTicket, topicsPractised, type LabQueue } from "@/lib/queue";
import { requireApprovedUser } from "@/lib/session";
import { getRecentSubmits, type RecentSubmit } from "@/lib/submissions";
import { splitTicket } from "@/lib/workspace/ticket";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-8 pt-10 pb-16 max-[900px]:px-4 max-[900px]:pt-7">
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </main>
  );
}

async function Dashboard() {
  const user = await requireApprovedUser("/dashboard");
  const [labs, recent] = await Promise.all([getLabQueues(user.id), getRecentSubmits(user.id, 5)]);
  const name = user.name.split(/\s+/)[0] || "there";
  const current = currentLab(labs, recent[0]?.labSlug);
  const ticket = current && nextTicket(current);

  if (current && ticket && !labs.some(hasStarted)) return <FirstVisit name={name} queue={current} ticket={ticket} />;

  // With everything done, keep showing the lab they were last in.
  const shown = current ?? labs.find((l) => l.lab.slug === recent[0]?.labSlug) ?? labs[0];
  if (!shown) return <Heading>Nothing on your desk yet, {name}</Heading>;
  return (
    <>
      <Heading>{ticket ? `Next on your desk, ${name}` : `Your desk is clear, ${name}`}</Heading>
      {ticket ? (
        <CurrentTicket queue={shown} ticket={ticket} />
      ) : (
        <Hero label="All done" queue={shown}>
          <h2 className="text-[34px] leading-[1.12] font-bold tracking-[-0.035em] max-[900px]:text-[26px]">You&rsquo;ve finished every lab.</h2>
          <p className="mt-3.5 max-w-[54ch] text-base leading-[1.6] text-app-soft">
            New ones will show up here. Until then, you can go back to any ticket and read why it broke.
          </p>
          <Link href="/learn" className={`${mainButton} mt-7 min-h-12 px-6 text-[15px]`}>
            See all labs <ArrowRightIcon className="size-4" />
          </Link>
        </Hero>
      )}
      <div className="mt-12 grid gap-12 min-[900px]:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold">{shown.lab.title}</h2>
            <Link href={`/learn/${shown.lab.slug}`} className={`-my-2 flex min-h-11 shrink-0 items-center rounded-lg text-sm font-semibold text-app-violet-soft hover:text-white ${focusRing}`}>
              Open lab
            </Link>
          </div>
          <TicketQueue queue={shown} />
        </section>
        <aside className="min-w-0">
          <Practised topics={topicsPractised(labs, shown)} />
          <RecentSubmits submits={recent} chapters={labs.flatMap((l) => l.chapters)} />
        </aside>
      </div>
    </>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h1 className="text-[30px] leading-tight font-bold tracking-[-0.03em] max-[900px]:text-2xl">{children}</h1>;
}

/** The big card at the top, with the lab's cover beside it. */
function Hero({ label, queue, children }: { label: string; queue: LabQueue; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="mt-[22px] flex overflow-hidden rounded-[20px] border border-[#2c2c35] bg-[#17171c]">
      <div className="min-w-0 flex-1 px-9 py-8 max-[900px]:p-6">{children}</div>
      <div className="relative w-[330px] shrink-0 max-[760px]:hidden">
        <LabPoster lab={queue.lab} crop="xMidYMin" className="absolute inset-0 size-full" />
      </div>
    </section>
  );
}

function TicketLine({ queue, ticket }: { queue: LabQueue; ticket: ChapterSummary }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[13px]">
      <span className="text-app-yellow">{ticket.ticket}</span>
      <span className="text-app-muted">
        Chapter {ticket.order} of {queue.chapters.length}
      </span>
    </p>
  );
}

function CurrentTicket({ queue, ticket }: { queue: LabQueue; ticket: ChapterSummary }) {
  const progress = queue.progress?.chapters.get(ticket.slug);
  return (
    <Hero label="Current ticket" queue={queue}>
      <TicketLine queue={queue} ticket={ticket} />
      <h2 className="mt-3 text-[34px] leading-[1.12] font-bold tracking-[-0.035em] text-balance max-[900px]:text-[26px]">{ticket.title}</h2>
      <p className="mt-3.5 max-w-[54ch] text-base leading-[1.6] text-app-soft">{ticket.summary}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href={`/learn/${queue.lab.slug}/${ticket.slug}`} className={`${mainButton} min-h-12 px-6 text-[15px]`}>
          {progress?.used || progress?.running ? "Continue fixing" : "Open the ticket"} <ArrowRightIcon className="size-4" />
        </Link>
        {progress?.running ? (
          <span className="text-[13.5px] text-app-soft">Your submit is being graded.</span>
        ) : progress?.best ? (
          <span className="flex items-center gap-2.5 text-[13.5px] text-app-soft">
            <TaskMeter tasks={scoreBars(progress.best)} />
            Best submit: {progress.best.passed} of {progress.best.total} tasks
          </span>
        ) : null}
      </div>
    </Hero>
  );
}

function Practised({ topics }: { topics: { topic: string; practised: boolean }[] }) {
  if (topics.length === 0) return null;
  return (
    <section className="mb-9">
      <h2 className="mb-3.5 text-lg font-bold">What you&rsquo;ve practised</h2>
      <ul className="flex flex-wrap gap-2 text-[13.5px] font-semibold">
        {topics.map(({ topic, practised }) =>
          practised ? (
            <li key={topic} className="flex items-center gap-[7px] rounded-lg border border-transparent bg-[#12291f] px-3 py-[7px] text-[#a6ebcb]">
              <CheckIcon aria-hidden className="size-3.5" strokeWidth={2.5} />
              {topic}
            </li>
          ) : (
            <li key={topic} className="rounded-lg border border-app-line-strong px-3 py-[7px] text-app-soft">
              {topic}
              <span className="sr-only">, not yet</span>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

function RecentSubmits({ submits, chapters }: { submits: RecentSubmit[]; chapters: ChapterSummary[] }) {
  // A submit outlives its chapter if that's ever taken out of the lab; there's nothing to open then.
  const rows = submits.flatMap((s) => {
    const chapter = chapters.find((c) => c.labSlug === s.labSlug && c.slug === s.chapterSlug);
    return chapter ? [{ ...s, ticket: chapter.ticket }] : [];
  });
  if (rows.length === 0) return null;
  return (
    <section>
      <h2 className="mb-1.5 text-lg font-bold">Recent submits</h2>
      <ol className="text-sm">
        {rows.map((s) => (
          <li key={s.id} className="border-b border-app-line">
            <Link
              href={`/learn/${s.labSlug}/${s.chapterSlug}/result?submit=${s.number}`}
              className={`flex min-h-11 items-center gap-3 rounded text-app-soft hover:text-white ${focusRing}`}
            >
              <span className="min-w-[78px] font-mono text-[12.5px]">{s.ticket}</span>
              <TaskMeter tasks={s.tasks} />
              <span className="sr-only">
                {s.tasks.filter(Boolean).length} of {s.tasks.length} tasks passed
              </span>
              <span className="ml-auto text-[13px] text-app-muted">
                <LocalDay iso={s.submittedAt} />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

const STEPS = [
  { title: "Read the ticket", body: "A teammate reports what customers see. Reproduce it in the preview." },
  { title: "Fix it and press Run", body: "Change the code and check it as often as you like. Runs are free." },
  { title: "Submit your fix", body: "Hidden tests grade it. Close the ticket to open the next one." },
];

/** Before the first submit: the first ticket, and how this works. */
async function FirstVisit({ name, queue, ticket }: { name: string; queue: LabQueue; ticket: ChapterSummary }) {
  const chapter = await getChapter(ticket.labSlug, ticket.slug);
  const reporter = chapter ? splitTicket(chapter.ticket).reporter : null;
  return (
    <>
      <Heading>Welcome, {name}. Here&rsquo;s your first ticket.</Heading>
      <Hero label="First ticket" queue={queue}>
        <TicketLine queue={queue} ticket={ticket} />
        <h2 className="mt-3 text-[38px] leading-[1.1] font-bold tracking-[-0.035em] text-balance max-[900px]:text-[28px]">{ticket.title}</h2>
        <div className="mt-[18px] flex gap-3.5">
          {reporter ? (
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-app-yellow text-[13px] font-extrabold text-[#231b00]">
              {reporter.initials}
            </span>
          ) : null}
          <div>
            <p className="max-w-[52ch] text-base leading-[1.6] text-app-body">{ticket.summary}</p>
            {reporter ? (
              <p className="mt-1 text-[13.5px] text-app-muted">
                Reported by {reporter.name}
                {reporter.role ? `, ${reporter.role}` : ""}
              </p>
            ) : null}
          </div>
        </div>
        <Link href={`/learn/${queue.lab.slug}/${ticket.slug}`} className={`${mainButton} mt-[30px] min-h-[52px] px-[26px] text-[15px]`}>
          Open the ticket <ArrowRightIcon className="size-4" />
        </Link>
      </Hero>
      <h2 className="mt-[52px] mb-[22px] text-xl font-bold">How a ticket works</h2>
      <ol className="grid gap-x-12 gap-y-7 min-[900px]:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span aria-hidden className="font-mono text-sm text-app-yellow">
              {i + 1}
            </span>
            <h3 className="mt-2 mb-1.5 text-lg font-bold">{s.title}</h3>
            <p className="text-[15px] leading-[1.55] text-app-soft">{s.body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse motion-reduce:animate-none" aria-hidden>
      <div className="h-9 w-72 max-w-full rounded-lg bg-app-card" />
      <div className="mt-[22px] h-[290px] rounded-[20px] bg-app-card" />
      <div className="mt-12 h-72 rounded-[20px] bg-app-card" />
    </div>
  );
}
