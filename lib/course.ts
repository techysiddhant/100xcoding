/**
 * The course rules, in one place and free of I/O so they're easy to test:
 *
 * - A chapter is complete when a graded submit passed every task, or the learner has used
 *   every submit they're allowed (so nobody is stuck behind a chapter forever).
 * - Chapters unlock in order: chapter n + 1 opens once chapter n is complete.
 *   A chapter the learner has reached never locks again: if they've submitted to it, or to any
 *   later chapter, it stays open. (Raising the submit limit reopens chapters that were complete
 *   only because the submits ran out; without this rule the chapters after them would lock.)
 * - A lab is complete when all its chapters are.
 * - A chapter's score is its best submit.
 */

/** 0 = unlimited submits. */
export type SubmitLimit = number;

/** What the database knows about one learner's submits for one chapter. */
export type ChapterAttempts = {
  /** Graded submits (status `done`). Our own failures don't count. */
  used: number;
  /** The best graded submit, or null if none yet. */
  best: { passed: number; total: number } | null;
  /** A submit is being graded right now. */
  running: boolean;
};

export const NO_ATTEMPTS: ChapterAttempts = { used: 0, best: null, running: false };

export type ChapterProgress = {
  status: "complete" | "open" | "locked";
  /** Every task passed in some submit. */
  solved: boolean;
  best: { passed: number; total: number } | null;
  used: number;
  /** Submits left; null = unlimited. */
  left: number | null;
  running: boolean;
  /** May submit now: unlocked, not complete-by-limit, nothing running. */
  canSubmit: boolean;
};

export function attemptsLeft(used: number, limit: SubmitLimit): number | null {
  return limit === 0 ? null : Math.max(0, limit - used);
}

export function isChapterComplete(a: ChapterAttempts, limit: SubmitLimit): boolean {
  const solved = a.best !== null && a.best.total > 0 && a.best.passed === a.best.total;
  return solved || attemptsLeft(a.used, limit) === 0;
}

/**
 * Progress through a lab, chapter by chapter, in the order given (the lab's order).
 * `attempts` is keyed by chapter slug; chapters without submits may be missing.
 */
export function labProgress(
  chapterSlugs: string[],
  attempts: Map<string, ChapterAttempts>,
  limit: SubmitLimit,
): {
  chapters: Map<string, ChapterProgress>;
  completed: number;
  total: number;
  complete: boolean;
  /** The chapter to continue with: the first one that's open. Null once the lab is complete. */
  next: string | null;
} {
  const chapters = new Map<string, ChapterProgress>();
  let previousComplete = true;
  let completed = 0;
  let next: string | null = null;
  // The furthest chapter with a submit (graded or running): it and everything before it was reached.
  const furthest = chapterSlugs.findLastIndex((slug) => {
    const a = attempts.get(slug);
    return a !== undefined && (a.used > 0 || a.running);
  });
  for (const [i, slug] of chapterSlugs.entries()) {
    const a = attempts.get(slug) ?? NO_ATTEMPTS;
    const complete = isChapterComplete(a, limit);
    const status = complete ? "complete" : previousComplete || i <= furthest ? "open" : "locked";
    const left = attemptsLeft(a.used, limit);
    chapters.set(slug, {
      status,
      solved: a.best !== null && a.best.total > 0 && a.best.passed === a.best.total,
      best: a.best,
      used: a.used,
      left,
      running: a.running,
      // A solved chapter can still be resubmitted while attempts remain (to try again is fine).
      canSubmit: status !== "locked" && left !== 0 && !a.running,
    });
    if (complete) completed++;
    else if (status === "open" && next === null) next = slug;
    previousComplete = complete;
  }
  return { chapters, completed, total: chapterSlugs.length, complete: completed === chapterSlugs.length, next };
}
