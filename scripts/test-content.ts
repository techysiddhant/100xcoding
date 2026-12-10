/**
 * `pnpm content:test` grades every chapter twice with the same setup as a real submit
 * (runner-image/vitest.config.mjs, run locally): the starter code must fail at least one
 * task, and the reference solution in <CONTENT_DIR>/<lab>/<chapter>/solution must pass all
 * of them. Visible and hidden tests both run, so a broken test shows up here before learners.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chapterSchema } from "../lib/content/schema";
import { getHiddenTests, getSolution } from "../lib/content/hidden";
import { CONTENT_ROOT } from "../lib/content/root";
import { createLocalRunner } from "../lib/runner/local";
import type { RunResult } from "../lib/runner/types";

const CONTENT = CONTENT_ROOT;

async function readDir(dir: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isFile()) out[`/${e.name}`] = await readFile(path.join(dir, e.name), "utf8");
  }
  return out;
}

function summary(r: RunResult) {
  if (r.kind !== "ok") return r.kind === "timeout" ? "timed out" : `runner error: ${r.error}`;
  return r.tasks.map((t) => `${t.passed ? "✓" : "✗"} ${t.id}${t.passed ? "" : ` (${t.message})`}`).join(", ");
}

async function main() {
  const runner = createLocalRunner();
  let failures = 0;
  for (const lab of await readdir(CONTENT)) {
    const labDir = path.join(CONTENT, lab);
    if (!(await readdir(labDir, { withFileTypes: true }).catch(() => null))) continue;
    for (const entry of await readdir(labDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(labDir, entry.name);
      const meta = chapterSchema.parse(JSON.parse(await readFile(path.join(dir, "chapter.json"), "utf8")));
      const starter = await readDir(path.join(dir, "starter"));
      const tests = { ...(await readDir(path.join(dir, "tests"))), ...(await getHiddenTests(lab, meta.slug)) };
      const solution = await getSolution(lab, meta.slug);

      const onStarter = await runner.run({ files: starter, hiddenTests: tests, tasks: meta.tasks });
      const onSolution = await runner.run({ files: { ...starter, ...solution }, hiddenTests: tests, tasks: meta.tasks });

      const starterOk = onStarter.kind === "ok" && onStarter.tasks.some((t) => !t.passed);
      const solutionOk = onSolution.kind === "ok" && onSolution.tasks.every((t) => t.passed);
      if (!starterOk || !solutionOk) failures++;
      console.log(`${starterOk && solutionOk ? "✓" : "✗"} ${lab}/${meta.slug} (${meta.ticket})`);
      console.log(`    starter:  ${summary(onStarter)}${starterOk ? "" : "  ← should fail at least one task"}`);
      console.log(`    solution: ${summary(onSolution)}${solutionOk ? "" : "  ← should pass every task"}`);
    }
  }
  if (failures) {
    console.error(`\n${failures} chapter(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll chapters behave as expected.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
