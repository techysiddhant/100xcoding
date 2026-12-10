import type { TaskResult } from "@/lib/db/schema";

export type RunInput = {
  /** Every file the app needs, learner's editable files merged over the starter, keyed "/App.js". */
  files: Record<string, string>;
  /** Hidden tests from the chapter's hidden/ folder, keyed by file name. Never sent to the browser. */
  hiddenTests: Record<string, string>;
  /** The case's tasks; test names map to them by their "task-n:" prefix. */
  tasks: { id: string; title: string }[];
};

export type RunResult =
  /** The tests ran (the learner's code may still have failed them): counts as the attempt. */
  | { kind: "ok"; tasks: TaskResult[]; durationMs: number }
  /** The learner's code hung or crashed the test run: counts as the attempt. */
  | { kind: "timeout"; durationMs: number }
  /** Our side failed (sandbox didn't start, network…): doesn't use the attempt. */
  | { kind: "infra_error"; error: string };

export interface Runner {
  readonly name: string;
  run(input: RunInput): Promise<RunResult>;
}

/** Limits from architecture/07-runner-daytona.md. */
export const LIMITS = {
  /** Vitest itself. */
  testRunSeconds: 20,
  /** The whole run, sandbox create to delete: create (up to 20 s) + upload + the test run. */
  totalMs: 55_000,
  maxFileBytes: 100 * 1024,
} as const;

/** Where files go inside the run folder, and the report Vitest writes. */
export const RUN_LAYOUT = {
  caseDir: "case",
  reportFile: "results.json",
  /** Pass absolute paths for config and report: Vitest resolves relative ones against --root. */
  vitestArgs: (config: string, caseDir: string, report: string) =>
    ["run", "--config", config, "--root", caseDir, "--reporter=json", `--outputFile=${report}`],
} as const;

/** A path from content ("/App.js") as a safe relative file name ("App.js"). */
export function relativeFileName(p: string): string {
  const rel = p.replace(/^\/+/, "");
  if (!rel || rel.includes("..") || rel.includes("\\") || rel.startsWith(".")) throw new Error(`Bad file path: ${p}`);
  return rel;
}
