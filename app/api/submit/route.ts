import * as Sentry from "@sentry/nextjs";
import { z } from "zod";
import { hasAccess } from "@/lib/access";
import { auth } from "@/lib/auth";
import { getChapter } from "@/lib/content";
import { getHiddenTests } from "@/lib/content/hidden";
import { gradeSubmission, type GradeResponse } from "@/lib/grade";
import { hasRole } from "@/lib/roles";
import { getRunner } from "@/lib/runner";
import { getLabProgress } from "@/lib/progress";
import { getSubmitLimit } from "@/lib/settings";
import { claimAttempt, finishAttempt, releaseAttempt } from "@/lib/submissions";

/**
 * POST /api/submit: a graded submit for a chapter. Waits for the result (~10–30 s).
 * Refused for locked chapters and once the learner has used every submit the limit allows
 * (`submit_attempts_per_chapter` in app_settings, read on each request).
 */

const body = z.object({
  lab: z.string().regex(/^[a-z0-9-]+$/),
  chapter: z.string().regex(/^[a-z0-9-]+$/),
  files: z.record(z.string(), z.unknown()),
});

/** Bigger than any honest request (a few editable files of at most 100 KB each). */
const MAX_BODY_BYTES = 512 * 1024;

/** At most one submit at a time per user (single Railway instance, so memory is enough). */
const inFlight = new Set<string>();

const STATUS: Record<GradeResponse["status"], number> = {
  done: 200,
  invalid: 400,
  no_attempts_left: 409,
  locked: 403,
  busy: 429,
  infra_error: 503,
};

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ status: "unauthorized" }, { status: 401 });
  // Accounts waiting for beta approval can't submit (the pages send them to /waiting).
  const { role, access } = session.user as typeof session.user & { role?: string | null };
  if (!hasAccess({ access, isAdmin: hasRole(role, "admin") })) {
    return Response.json({ status: "pending" }, { status: 403 });
  }

  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    return Response.json({ status: "invalid", error: "Submission is too large" } satisfies GradeResponse, { status: 413 });
  }
  let parsed;
  try {
    parsed = body.safeParse(JSON.parse(text));
  } catch {
    parsed = null;
  }
  if (!parsed?.success) {
    return Response.json({ status: "invalid", error: "Bad request" } satisfies GradeResponse, { status: 400 });
  }
  const { lab, chapter, files } = parsed.data;

  const data = await getChapter(lab, chapter);
  if (!data) return Response.json({ status: "invalid", error: "Unknown chapter" } satisfies GradeResponse, { status: 404 });

  const userId = session.user.id;
  // Chapters unlock in order; the page hides Submit on locked ones, this enforces it.
  const progress = await getLabProgress(userId, lab);
  if (progress?.chapters.get(chapter)?.status === "locked") {
    return Response.json({ status: "locked" } satisfies GradeResponse, { status: STATUS.locked });
  }
  const limit = progress?.limit ?? (await getSubmitLimit());

  if (inFlight.has(userId)) {
    return Response.json({ status: "busy" } satisfies GradeResponse, { status: STATUS.busy });
  }
  inFlight.add(userId);
  try {
    const result = await gradeSubmission(
      { meta: data.meta, starter: data.files, files },
      {
        runner: getRunner(),
        claim: (submitted) => claimAttempt({ userId, labSlug: lab, chapterSlug: chapter, files: submitted, limit }),
        finish: finishAttempt,
        release: releaseAttempt,
        hiddenTests: () => getHiddenTests(lab, chapter),
        // An issue (not just a log line), so a broken runner or snapshot alerts us.
        onInfraError: (reason, context) =>
          Sentry.captureMessage(`Grading failed on our side: ${reason.slice(0, 200)}`, {
            level: "error",
            tags: { area: "submit", runner: context.runner, chapter: `${lab}/${context.chapter}` },
            extra: { reason },
          }),
      },
    );
    return Response.json(result, { status: STATUS[result.status] });
  } finally {
    inFlight.delete(userId);
  }
}
