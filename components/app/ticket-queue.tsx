import Link from "next/link";
import { CheckIcon, CircleIcon, LockIcon } from "lucide-react";
import { focusRing } from "@/components/editor/ui";
import { nextTicket, type LabQueue } from "@/lib/queue";
import { scoreBars, TaskMeter } from "./task-meter";

/** A lab's tickets in order, one line each. `loading` leaves out where the learner is. */
export function TicketQueue({ queue, loading = false }: { queue: LabQueue; loading?: boolean }) {
  const next = loading ? null : nextTicket(queue);
  return (
    <ol className="border-b border-app-line">
      {queue.chapters.map((c) => {
        const p = queue.progress?.chapters.get(c.slug);
        const isNext = c.slug === next?.slug;
        const locked = !loading && !isNext && (p ? p.status === "locked" : true);
        const look = "size-4 shrink-0";
        return (
          <li key={c.slug} className="border-t border-app-line">
            <Link
              href={`/learn/${queue.lab.slug}/${c.slug}`}
              className={`flex min-h-[52px] flex-wrap items-center gap-x-4 gap-y-1.5 px-1 py-3.5 hover:bg-app-card ${locked ? "text-app-muted" : "text-app-text"} ${focusRing}`}
            >
              {isNext ? (
                <span aria-hidden className="mx-[3px] size-2.5 shrink-0 rounded-full bg-app-yellow" />
              ) : p?.status === "complete" ? (
                <CheckIcon aria-hidden strokeWidth={2.5} className={`${look} ${p.solved ? "text-app-green" : "text-app-muted"}`} />
              ) : locked ? (
                <LockIcon aria-hidden className={`${look} text-app-faint`} />
              ) : (
                <CircleIcon aria-hidden className={`${look} text-app-faint`} />
              )}
              <span className={`w-24 font-mono text-[12.5px] ${isNext ? "text-app-yellow" : "text-app-muted"}`}>{c.ticket}</span>
              <span className="min-w-0 flex-[1_1_240px] text-[15px] max-[640px]:order-last max-[640px]:basis-full font-semibold">{c.title}</span>
              <span className="flex items-center gap-2.5 text-[13px] max-[640px]:ml-auto whitespace-nowrap text-app-muted">
                {loading ? null : p?.running ? (
                  "Grading…"
                ) : p?.best ? (
                  <>
                    <TaskMeter tasks={scoreBars(p.best)} />
                    <span>
                      {p.best.passed} of {p.best.total}
                      <span className="sr-only"> tasks passed</span>
                    </span>
                  </>
                ) : isNext ? (
                  "Up next"
                ) : locked ? (
                  "Locked"
                ) : (
                  "Open"
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
