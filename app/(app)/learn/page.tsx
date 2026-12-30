import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { LabPoster } from "@/components/app/lab-poster";
import { TicketQueue } from "@/components/app/ticket-queue";
import { lightButton, mainButton, quietButton } from "@/components/editor/ui";
import { getLabQueues } from "@/lib/progress";
import { currentLab, hasStarted, nextTicket, type LabQueue } from "@/lib/queue";
import { getCurrentUser } from "@/lib/session";
import { getRecentSubmits } from "@/lib/submissions";

export const metadata: Metadata = { title: "Labs", robots: { index: false } };

export default function LabsPage() {
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-8 pt-10 pb-16 max-[900px]:px-4 max-[900px]:pt-7">
      <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.045em] max-[900px]:text-4xl">Pick a queue. Clear it.</h1>
      <p className="mt-3.5 max-w-[58ch] text-base leading-[1.6] text-app-soft">
        Each lab is a team&rsquo;s bug queue. Read the report, fix the code in your browser, and hidden tests grade your fix.
      </p>
      <Suspense fallback={<div className="mt-10 h-[500px] animate-pulse rounded-[18px] bg-app-card motion-reduce:animate-none" aria-hidden />}>
        <Labs />
      </Suspense>
    </main>
  );
}

async function Labs() {
  const user = await getCurrentUser();
  const [labs, recent] = await Promise.all([getLabQueues(user?.id ?? null), user ? getRecentSubmits(user.id, 1) : []]);
  const current = currentLab(labs, recent[0]?.labSlug);
  return (
    <div className="mt-10 grid gap-14">
      {labs.map((queue) => (
        <LabRow key={queue.lab.slug} queue={queue} main={queue === current} />
      ))}
    </div>
  );
}

/** One lab: its cover, its tickets, and where to go on. Only the lab they're on gets the main button. */
function LabRow({ queue, main }: { queue: LabQueue; main: boolean }) {
  const { lab, chapters, progress } = queue;
  const next = nextTicket(queue);
  const started = hasStarted(queue);
  const href = `/learn/${lab.slug}`;
  return (
    <article className="grid items-center gap-10 max-[900px]:gap-6 min-[900px]:grid-cols-[minmax(260px,380px)_minmax(0,1fr)]">
      <LabPoster lab={lab} className="aspect-3/4 w-full rounded-[18px] max-[900px]:aspect-4/5 max-[900px]:max-w-[360px]" crop="xMidYMin" />
      <div className="min-w-0">
        <p className="flex flex-wrap gap-x-[18px] gap-y-2 text-sm text-app-muted">
          {progress?.complete ? (
            <span className="font-bold text-app-green">Complete</span>
          ) : started ? (
            <span className="font-bold text-app-yellow">In progress</span>
          ) : (
            <span className="font-bold text-white">New</span>
          )}
          <span>{lab.level}</span>
          <span>{chapters.length} tickets</span>
        </p>
        <h2 className="mt-3 text-[34px] leading-[1.12] font-bold tracking-[-0.035em] max-[900px]:text-[26px]">{lab.title}</h2>
        <p className="mt-3.5 mb-6 max-w-[60ch] text-[15.5px] leading-[1.6] text-app-soft">{lab.description}</p>
        <TicketQueue queue={queue} />
        <div className="mt-[26px] flex flex-wrap gap-3">
          {next ? (
            <Link href={`${href}/${next.slug}`} className={`${main ? mainButton : lightButton} min-h-12`}>
              {started ? "Continue" : "Start"} with {next.ticket} <ArrowRightIcon className="size-4" />
            </Link>
          ) : null}
          <Link href={href} aria-label={`Lab details: ${lab.title}`} className={`${quietButton} min-h-12`}>
            Lab details
          </Link>
        </div>
      </div>
    </article>
  );
}
