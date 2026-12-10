import type { TaskResult } from "@/lib/db/schema";
import { taskIdOf } from "@/lib/content/schema";

/** The parts of Vitest's JSON reporter output (Jest-compatible) that grading reads. */
type VitestJson = {
  testResults?: {
    name?: string;
    status?: string;
    message?: string;
    assertionResults?: { title?: string; status?: string; failureMessages?: string[] }[];
  }[];
};

const MAX_MESSAGE = 500;

function firstLine(text: string | undefined): string | null {
  const line = text
    ?.replace(/\u001b\[[0-9;]*m/g, "")
    .split("\n")
    .map((l) => l.trim())
    .find(Boolean);
  return line ? line.slice(0, MAX_MESSAGE) : null;
}

/**
 * Turns Vitest's JSON report into one result per task. A task passes only if it has at
 * least one test and every one of its tests passed. A task with no results (its test file
 * failed to load, e.g. the learner's code has a syntax error) fails, with that file's error.
 */
export function gradeVitestJson(report: unknown, tasks: { id: string; title: string }[]): TaskResult[] {
  const files = (report as VitestJson | null)?.testResults ?? [];
  const byTask = new Map<string, { passed: boolean; message: string | null }[]>();
  const loadErrors: string[] = [];

  for (const file of files) {
    const assertions = file.assertionResults ?? [];
    if (assertions.length === 0 && file.status === "failed") {
      const msg = firstLine(file.message);
      if (msg) loadErrors.push(msg);
    }
    for (const a of assertions) {
      const id = a.title ? taskIdOf(a.title) : null;
      if (!id) continue;
      const list = byTask.get(id) ?? [];
      list.push({ passed: a.status === "passed", message: a.status === "passed" ? null : firstLine(a.failureMessages?.[0]) });
      byTask.set(id, list);
    }
  }

  return tasks.map(({ id, title }) => {
    const results = byTask.get(id);
    if (!results || results.length === 0) {
      return { id, title, passed: false, message: loadErrors[0] ?? "No test ran for this task." };
    }
    const failed = results.find((r) => !r.passed);
    return { id, title, passed: !failed, message: failed ? (failed.message ?? "A test failed.") : null };
  });
}
