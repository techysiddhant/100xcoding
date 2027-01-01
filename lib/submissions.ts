import "server-only";
import { io } from "next/cache";
import { and, desc, eq, inArray, lt, sql } from "drizzle-orm";
import { db } from "./db";
import { isMissingTable } from "./db/errors";
import { submissions, type TaskResult } from "./db/schema";
import { TIMED_OUT_MESSAGE } from "./grade";

/** A `running` row older than this is from a crashed request: it counts as `error`. */
export const STALE_RUNNING_MS = 5 * 60 * 1000;

export type GradedTask = { id: string; title: string; passed: boolean };

/** One graded submit as the page shows it. Test messages are left out: they quote the hidden tests. */
export type Attempt =
  | { id: string; status: "running"; submittedAt: string }
  | {
      id: string;
      status: "done";
      passed: number;
      total: number;
      tasks: GradedTask[];
      timedOut: boolean;
      /** The learner's own submitted files (path → code), so they can look back at them. */
      files: Record<string, string>;
      /** ISO time the grade was saved. */
      submittedAt: string;
    };

const where = (userId: string, labSlug: string, chapterSlug: string) =>
  and(eq(submissions.userId, userId), eq(submissions.labSlug, labSlug), eq(submissions.chapterSlug, chapterSlug));

/** The learner's submits for a chapter, newest first. Leaves out our failures and stuck rows. */
export async function getAttempts(userId: string, labSlug: string, chapterSlug: string): Promise<Attempt[]> {
  // Database reads open connections, and pg's sign-in to Postgres makes a random nonce
  // (crypto.getRandomValues); the stale check reads the clock. Request-time work, not prerender.
  await io();
  let rows;
  try {
    rows = await db
      .select()
      .from(submissions)
      .where(and(where(userId, labSlug, chapterSlug), inArray(submissions.status, ["running", "done"])))
      .orderBy(desc(submissions.createdAt));
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
  const now = Date.now();
  return rows.flatMap((row): Attempt[] => {
    if (row.status === "running") {
      return now - row.createdAt.getTime() > STALE_RUNNING_MS
        ? []
        : [{ id: row.id, status: "running", submittedAt: row.createdAt.toISOString() }];
    }
    const results = row.taskResults ?? [];
    return [
      {
        id: row.id,
        status: "done",
        passed: row.passed ?? 0,
        total: row.total ?? results.length,
        tasks: results.map(({ id, title, passed }) => ({ id, title, passed })),
        timedOut: results.some((t) => t.message === TIMED_OUT_MESSAGE),
        files: row.files,
        submittedAt: (row.finishedAt ?? row.createdAt).toISOString(),
      },
    ];
  });
}

export type RecentSubmit = { id: string; labSlug: string; chapterSlug: string; /** 1 = their first for that chapter. */ number: number; tasks: boolean[]; submittedAt: string };

/** The learner's latest graded submits across every lab, newest first. */
export async function getRecentSubmits(userId: string, limit: number): Promise<RecentSubmit[]> {
  await io(); // a database read at request time (see getAttempts)
  try {
    const rows = await db
      .select({
        id: submissions.id,
        labSlug: submissions.labSlug,
        chapterSlug: submissions.chapterSlug,
        number: sql<number>`row_number() over (partition by ${submissions.labSlug}, ${submissions.chapterSlug} order by ${submissions.createdAt})`.mapWith(Number),
        taskResults: submissions.taskResults,
        createdAt: submissions.createdAt,
        finishedAt: submissions.finishedAt,
      })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), eq(submissions.status, "done")))
      .orderBy(desc(submissions.createdAt))
      .limit(limit);
    return rows.map(({ taskResults, createdAt, finishedAt, ...row }) => ({
      ...row,
      tasks: (taskResults ?? []).map((t) => t.passed),
      submittedAt: (finishedAt ?? createdAt).toISOString(),
    }));
  } catch (e) {
    if (isMissingTable(e)) return [];
    throw e;
  }
}

/**
 * Claim a submit. In one transaction, locked per (user, chapter) so double clicks and
 * parallel tabs can't both get through: retire stuck `running` rows, refuse if one is
 * running or the limit is reached (0 = unlimited), else insert a `running` row.
 */
export async function claimAttempt(input: {
  userId: string;
  labSlug: string;
  chapterSlug: string;
  files: Record<string, string>;
  limit: number;
}): Promise<{ id: string } | { refused: "running" | "limit" }> {
  const { userId, labSlug, chapterSlug, files, limit } = input;
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`${userId}:${labSlug}:${chapterSlug}`}))`);
    const staleBefore = new Date(Date.now() - STALE_RUNNING_MS);
    await tx
      .update(submissions)
      .set({ status: "error", errorMessage: "stuck in running; retired by a later submit", finishedAt: new Date() })
      .where(and(where(userId, labSlug, chapterSlug), eq(submissions.status, "running"), lt(submissions.createdAt, staleBefore)));

    const [counts] = await tx
      .select({
        done: sql<number>`count(*) filter (where ${submissions.status} = 'done')`.mapWith(Number),
        running: sql<number>`count(*) filter (where ${submissions.status} = 'running')`.mapWith(Number),
      })
      .from(submissions)
      .where(where(userId, labSlug, chapterSlug));
    if (counts.running > 0) return { refused: "running" as const };
    if (limit > 0 && counts.done >= limit) return { refused: "limit" as const };

    const [row] = await tx
      .insert(submissions)
      .values({ userId, labSlug, chapterSlug, files, status: "running", createdAt: new Date() })
      .returning({ id: submissions.id });
    return { id: row.id };
  });
}

export async function finishAttempt(id: string, tasks: TaskResult[], durationMs: number) {
  await db
    .update(submissions)
    .set({
      status: "done",
      passed: tasks.filter((t) => t.passed).length,
      total: tasks.length,
      taskResults: tasks,
      durationMs,
      finishedAt: sql`now()`,
    })
    .where(eq(submissions.id, id));
}

/** Our side failed: give the attempt back. */
export async function releaseAttempt(id: string, errorMessage: string) {
  await db
    .update(submissions)
    .set({ status: "error", errorMessage: errorMessage.slice(0, 2000), finishedAt: sql`now()` })
    .where(eq(submissions.id, id));
}
