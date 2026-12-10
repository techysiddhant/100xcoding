import type { TaskResult } from "@/lib/db/schema";
import type { ChapterMeta } from "@/lib/content/schema";
import type { Runner } from "@/lib/runner/types";
import { LIMITS } from "@/lib/runner/types";

/** Messages quote hidden tests, so the page only learns pass/fail per task. */
export type GradeResponse =
  | { status: "done"; passed: number; total: number; tasks: { id: string; title: string; passed: boolean }[]; timedOut: boolean }
  | { status: "invalid"; error: string }
  | { status: "no_attempts_left" }
  | { status: "locked" }
  | { status: "busy" }
  | { status: "infra_error" };

export type GradeDeps = {
  runner: Runner;
  /** Claims a submit, or says why not: one is already running, or the limit is reached. */
  claim: (files: Record<string, string>) => Promise<{ id: string } | { refused: "running" | "limit" }>;
  finish: (id: string, tasks: TaskResult[], durationMs: number) => Promise<void>;
  release: (id: string, error: string) => Promise<void>;
  hiddenTests: () => Promise<Record<string, string>>;
  /** Our side failed (the learner keeps their attempt). Wired to Sentry in the route. */
  onInfraError?: (reason: string, context: { chapter: string; runner: string }) => void;
};

export const TIMED_OUT_MESSAGE = "Your code didn't finish in time.";

/** Checks the submitted files: exactly the chapter's editable files, as strings, within the size limit. */
export function validateFiles(meta: ChapterMeta, files: unknown): { ok: true; files: Record<string, string> } | { ok: false; error: string } {
  if (!files || typeof files !== "object" || Array.isArray(files)) return { ok: false, error: "files must be an object" };
  const entries = Object.entries(files as Record<string, unknown>);
  const allowed = new Set(meta.editableFiles);
  for (const [p, code] of entries) {
    if (!allowed.has(p)) return { ok: false, error: `${p} can't be submitted` };
    if (typeof code !== "string") return { ok: false, error: `${p} must be text` };
    if (Buffer.byteLength(code, "utf8") > LIMITS.maxFileBytes) return { ok: false, error: `${p} is over ${LIMITS.maxFileBytes / 1024} KB` };
  }
  for (const p of meta.editableFiles) {
    if (!(p in (files as object))) return { ok: false, error: `${p} is missing` };
  }
  return { ok: true, files: Object.fromEntries(entries) as Record<string, string> };
}

/**
 * One graded submit: claim an attempt (within the limit), run the hidden tests against the starter files with
 * the learner's files on top, and save the score. If our side fails, the attempt is given back.
 */
export async function gradeSubmission(
  input: { meta: ChapterMeta; starter: Record<string, string>; files: unknown },
  deps: GradeDeps,
): Promise<GradeResponse> {
  const checked = validateFiles(input.meta, input.files);
  if (!checked.ok) return { status: "invalid", error: checked.error };

  const claimed = await deps.claim(checked.files);
  if ("refused" in claimed) return { status: claimed.refused === "limit" ? "no_attempts_left" : "busy" };
  const { id } = claimed;

  let result;
  try {
    result = await deps.runner.run({
      files: { ...input.starter, ...checked.files },
      hiddenTests: await deps.hiddenTests(),
      tasks: input.meta.tasks,
    });
  } catch (e) {
    result = { kind: "infra_error" as const, error: e instanceof Error ? e.message : String(e) };
  }

  if (result.kind === "infra_error") {
    const reason = `${deps.runner.name}: ${result.error}`;
    // Server log only: the learner sees a generic "try again", and the attempt isn't used.
    console.error(`[submit] infra error for ${input.meta.slug}: ${reason}`);
    deps.onInfraError?.(reason, { chapter: input.meta.slug, runner: deps.runner.name });
    await deps.release(id, reason);
    return { status: "infra_error" };
  }

  const tasks: TaskResult[] =
    result.kind === "timeout"
      ? input.meta.tasks.map((t) => ({ ...t, passed: false, message: TIMED_OUT_MESSAGE }))
      : result.tasks;
  await deps.finish(id, tasks, result.durationMs);
  return {
    status: "done",
    passed: tasks.filter((t) => t.passed).length,
    total: tasks.length,
    tasks: tasks.map(({ id: taskId, title, passed }) => ({ id: taskId, title, passed })),
    timedOut: result.kind === "timeout",
  };
}
