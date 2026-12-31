import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { getLab, getLabs } from "./content";
import { labProgress, type ChapterAttempts } from "./course";
import { db } from "./db";
import { isMissingTable } from "./db/errors";
import { submissions } from "./db/schema";
import { getSubmitLimit } from "./settings";
import { STALE_RUNNING_MS } from "./submissions";

/** Best submit first: highest share of tasks passed, then most passed, then newest. */
const bestOrder = sql`${submissions.passed}::float / nullif(${submissions.total}, 0) desc nulls last, ${submissions.passed} desc nulls last, ${submissions.createdAt} desc`;

/** Per chapter: graded submits used, the best score, and whether one is running. */
export const getLabAttempts = cache(async (userId: string, labSlug: string): Promise<Map<string, ChapterAttempts>> => {
  // Database reads open connections, and pg's sign-in to Postgres makes a random nonce
  // (crypto.getRandomValues). Tell Next.js this is request-time work, not prerender.
  await io();
  const staleBefore = new Date(Date.now() - STALE_RUNNING_MS);
  try {
    const rows = await db
      .select({
        chapterSlug: submissions.chapterSlug,
        used: sql<number>`count(*) filter (where ${submissions.status} = 'done')`.mapWith(Number),
        // Passed and total from the same submit (the best by share passed), so a change in a
        // chapter's task count between submits can't mix two rows into a score nobody got.
        bestPassed: sql<number | null>`(array_agg(${submissions.passed} order by ${bestOrder}) filter (where ${submissions.status} = 'done'))[1]`,
        total: sql<number | null>`(array_agg(${submissions.total} order by ${bestOrder}) filter (where ${submissions.status} = 'done'))[1]`,
        running: sql<boolean>`coalesce(bool_or(${submissions.status} = 'running' and ${submissions.createdAt} >= ${staleBefore}), false)`,
      })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), eq(submissions.labSlug, labSlug)))
      .groupBy(submissions.chapterSlug);
    return new Map(
      rows.map((r) => [
        r.chapterSlug,
        {
          used: r.used,
          best: r.bestPassed === null || r.total === null ? null : { passed: Number(r.bestPassed), total: Number(r.total) },
          running: Boolean(r.running),
        },
      ]),
    );
  } catch (e) {
    // Until migration 0003 is applied the columns don't exist; show everything as not started.
    if (isMissingTable(e)) {
      console.warn("[progress] submissions table is out of date: run `pnpm db:migrate`.");
      return new Map();
    }
    throw e;
  }
});

/** A learner's progress through a lab: each chapter's status, the next one, and completion. */
export const getLabProgress = cache(async (userId: string, labSlug: string) => {
  const [lab, attempts, limit] = await Promise.all([getLab(labSlug), getLabAttempts(userId, labSlug), getSubmitLimit()]);
  if (!lab) return null;
  return { ...labProgress(lab.chapters.map((c) => c.slug), attempts, limit), limit };
});

export type LabProgress = NonNullable<Awaited<ReturnType<typeof getLabProgress>>>;

/** Every lab with its chapters, and the learner's progress in it (null when signed out). */
export async function getLabQueues(userId: string | null) {
  const labs = (await Promise.all((await getLabs()).map((l) => getLab(l.slug)))).filter((d) => d !== null);
  return Promise.all(labs.map(async (d) => ({ ...d, progress: userId ? await getLabProgress(userId, d.lab.slug) : null })));
}
