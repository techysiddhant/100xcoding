"use client";

import { useState } from "react";
import { CheckCircle2Icon, FileCode2Icon, Loader2Icon, XCircleIcon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";
import type { Attempt } from "@/lib/submissions";
import { SubmissionDialog } from "./submission-dialog";

type Done = Extract<Attempt, { status: "done" }>;

/** Every graded submit for the chapter, newest first, like LeetCode's Submissions tab. */
export function SubmissionsList({ attempts, progress }: { attempts: Attempt[]; progress: ChapterProgress }) {
  const [viewing, setViewing] = useState<{ attempt: Done; number: number } | null>(null);
  const limitNote =
    progress.left === null
      ? "Submits are unlimited right now."
      : `${progress.left} graded submit${progress.left === 1 ? "" : "s"} left for this chapter.`;

  if (attempts.length === 0) {
    return (
      <p className="text-sm text-white/60">
        No submits yet. Run your code as often as you like, then Submit to grade it against the full hidden tests.{" "}
        <span className="text-white/40">{limitNote}</span>
      </p>
    );
  }

  return (
    <div>
      <p className="mb-2 text-xs text-white/50">{limitNote} Your best submit is your score.</p>
      <ol className="divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10">
        {attempts.map((a, i) => {
          const number = attempts.length - i;
          if (a.status === "running") {
            return (
              <li key={a.id} className="flex items-center gap-3 px-3 py-2 text-sm text-white/70">
                <span className="w-6 text-white/40 tabular-nums">#{number}</span>
                <Loader2Icon className="size-4 animate-spin text-brand-soft" /> Grading…
              </li>
            );
          }
          const all = a.passed === a.total;
          return (
            <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
              <span className="w-6 text-white/40 tabular-nums">#{number}</span>
              <span className={`font-semibold ${all ? "text-emerald-300" : "text-white"}`}>
                {all ? "Accepted" : `${a.passed}/${a.total} tasks`}
              </span>
              <span className="flex gap-1" aria-label={`${a.passed} of ${a.total} tasks passed`}>
                {a.tasks.map((t) =>
                  t.passed ? (
                    <CheckCircle2Icon key={t.id} className="size-3.5 text-emerald-400" aria-hidden />
                  ) : (
                    <XCircleIcon key={t.id} className="size-3.5 text-red-400" aria-hidden />
                  ),
                )}
              </span>
              {a.timedOut ? <span className="text-xs text-amber-300">timed out</span> : null}
              <span className="ml-auto text-xs text-white/40">{when(a.submittedAt)}</span>
              <button
                type="button"
                onClick={() => setViewing({ attempt: a, number })}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/70 hover:bg-white/5 hover:text-white"
              >
                <FileCode2Icon className="size-3.5" /> View code
              </button>
            </li>
          );
        })}
      </ol>
      {viewing ? <SubmissionDialog submission={viewing.attempt} number={viewing.number} onClose={() => setViewing(null)} /> : null}
    </div>
  );
}

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
