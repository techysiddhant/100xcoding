"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2Icon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";
import type { Attempt } from "@/lib/submissions";
import { when } from "./local-time";
import { SubmissionDialog } from "./submission-dialog";
import { TaskMark } from "./task-list";
import { focusRing, quietButton } from "./ui";

export type GradedAttempt = Extract<Attempt, { status: "done" }>;

/** Every graded submit for the chapter, newest first. */
export function SubmissionsList({
  attempts,
  progress,
  resultHref,
  onCompare,
  onOpenCode,
}: {
  attempts: Attempt[];
  progress: ChapterProgress;
  /** The result page; `?submit=n` opens one submit's. */
  resultHref: string;
  onCompare: (attempt: GradedAttempt, number: number) => void;
  /** Put a submit's code back in the editor. */
  onOpenCode: (files: Record<string, string>, path: string) => void;
}) {
  const [viewing, setViewing] = useState<{ attempt: GradedAttempt; number: number } | null>(null);
  const limitNote =
    progress.left === null
      ? "Submits are unlimited right now."
      : `${progress.left} graded submit${progress.left === 1 ? "" : "s"} left for this chapter.`;

  if (attempts.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-app-soft">
        No submits yet. Run your code as often as you like, then Submit to grade it against the full hidden tests.{" "}
        <span className="text-app-muted">{limitNote}</span>
      </p>
    );
  }

  return (
    <>
      <p className="mb-3 text-xs text-app-muted">{limitNote} Your best submit is your score.</p>
      <ol className="grid gap-2.5">
        {attempts.map((a, i) => {
          const number = attempts.length - i;
          if (a.status === "running") {
            return (
              <li key={a.id} className="flex items-center justify-between rounded-[10px] bg-app-card p-3.5 text-sm font-bold">
                Submit {number}
                <span className="flex items-center gap-2 font-semibold text-app-violet-soft">
                  <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" /> Grading…
                </span>
              </li>
            );
          }
          const all = a.passed === a.total;
          return (
            <li key={a.id} className="rounded-[10px] bg-app-card p-3.5">
              <p className="flex justify-between gap-3 text-sm font-bold">
                <Link href={`${resultHref}?submit=${number}`} className={`rounded underline decoration-app-line-strong underline-offset-4 hover:decoration-current ${focusRing}`}>
                  Submit {number}
                </Link>
                <span className={all ? "text-app-green" : ""}>{all ? "All tasks passed" : `${a.passed} of ${a.total} tasks`}</span>
              </p>
              <p className="mt-1 text-xs text-app-muted">
                {when(a.submittedAt)}
                {a.timedOut ? <span className="text-app-yellow"> · timed out</span> : null}
              </p>
              <ul aria-label="Task results" className="my-3 grid gap-1.5 text-[13px] text-app-soft">
                {a.tasks.map((t) => (
                  <li key={t.id} className="flex gap-2">
                    <TaskMark state={t.passed ? "pass" : "fail"} />
                    {t.title}
                  </li>
                ))}
              </ul>
              <div className="grid gap-2">
                <button type="button" onClick={() => onCompare(a, number)} className={quietButton}>
                  Compare with my code
                </button>
                <button type="button" onClick={() => setViewing({ attempt: a, number })} className={`${quietButton} border-transparent text-app-soft`}>
                  View code
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {viewing ? (
        <SubmissionDialog submission={viewing.attempt} number={viewing.number} onClose={() => setViewing(null)} onOpenCode={onOpenCode} />
      ) : null}
    </>
  );
}
