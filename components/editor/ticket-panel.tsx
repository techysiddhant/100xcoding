"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckCircle2Icon, LockIcon, TrophyIcon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";
import type { Attempt } from "@/lib/submissions";
import { SubmissionsList, type GradedAttempt } from "./submissions-list";
import { focusRing, toggle } from "./ui";

export type LeftTab = "ticket" | "submits" | "why";
export type ChapterNav = { href: string; label: string } | null;

/** The left panel: the ticket, past submits, and (once it's finished) why it broke. */
export function TicketPanel({
  tab,
  onTab,
  ticket,
  why,
  attempts,
  progress,
  next,
  labHref,
  labComplete,
  resultHref,
  onCompare,
  onOpenCode,
}: {
  tab: LeftTab;
  onTab: (tab: LeftTab) => void;
  ticket: ReactNode;
  /** Null until the chapter is complete: the server doesn't send it before then. */
  why: ReactNode | null;
  attempts: Attempt[];
  progress: ChapterProgress;
  next: ChapterNav;
  labHref: string;
  labComplete: boolean;
  resultHref: string;
  onCompare: (attempt: GradedAttempt, number: number) => void;
  onOpenCode: (files: Record<string, string>, path: string) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-0.5 border-b border-app-line px-2.5 py-2">
        <button type="button" aria-pressed={tab === "ticket"} onClick={() => onTab("ticket")} className={toggle(tab === "ticket")}>
          Ticket
        </button>
        <button type="button" aria-pressed={tab === "submits"} onClick={() => onTab("submits")} className={toggle(tab === "submits")}>
          Submits <span className="text-app-muted">{attempts.length}</span>
        </button>
        <button type="button" aria-pressed={tab === "why"} onClick={() => onTab("why")} className={toggle(tab === "why")}>
          {why ? null : <LockIcon className="size-3.5" aria-label="Locked:" />} Why it broke
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {progress.status === "complete" ? <CompleteBanner progress={progress} next={next} labHref={labHref} labComplete={labComplete} /> : null}
        {tab === "ticket" ? ticket : null}
        {tab === "submits" ? <SubmissionsList attempts={attempts} progress={progress} resultHref={resultHref} onCompare={onCompare} onOpenCode={onOpenCode} /> : null}
        {tab === "why" ? (
          (why ?? (
            <div className="pt-8 text-center text-sm leading-normal text-app-muted">
              <LockIcon className="mx-auto size-6" />
              <p className="mt-3">The full explanation opens when you finish this chapter, so it can&rsquo;t give the fix away.</p>
            </div>
          ))
        ) : null}
      </div>
    </>
  );
}

function CompleteBanner({ progress, next, labHref, labComplete }: { progress: ChapterProgress; next: ChapterNav; labHref: string; labComplete: boolean }) {
  const { best, solved } = progress;
  return (
    <div className={`mb-5 rounded-xl border p-3.5 ${solved ? "border-app-green/40 bg-app-green/10" : "border-app-line-strong bg-app-card"}`}>
      <p className="flex items-center gap-2 text-sm font-bold">
        {labComplete ? <TrophyIcon className="size-4 text-app-yellow" /> : <CheckCircle2Icon className={`size-4 ${solved ? "text-app-green" : "text-app-muted"}`} />}
        {labComplete ? "Lab complete" : "Chapter complete"}
      </p>
      <p className="mt-1 text-[13px] leading-normal text-app-soft">
        {solved
          ? `Every task passed${best ? ` (${best.passed} of ${best.total})` : ""}.`
          : `Best submit: ${best?.passed ?? 0} of ${best?.total ?? 0} tasks. No submits left, so you can move on.`}{" "}
        &ldquo;Why it broke&rdquo; is open.
      </p>
      <Link href={next?.href ?? labHref} className={`mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-bold text-app-violet-soft hover:text-white ${focusRing}`}>
        {next?.label ?? "Back to the lab"} <ArrowRightIcon className="size-4" />
      </Link>
    </div>
  );
}
