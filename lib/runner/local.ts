import { spawn } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { gradeVitestJson } from "./vitest-results";
import { LIMITS, RUN_LAYOUT, relativeFileName, type RunInput, type RunResult, type Runner } from "./types";

/**
 * Runs the hidden tests with this machine's Vitest, using the sandbox's own config
 * (runner-image/vitest.config.mjs). It executes the submitted code on this machine, so it is
 * for development and content checks only: never in production, where Daytona isolates it.
 */
export function createLocalRunner(root = process.cwd()): Runner {
  return {
    name: "local",
    async run(input: RunInput): Promise<RunResult> {
      if (process.env.NODE_ENV === "production") {
        return { kind: "infra_error", error: "The local runner is disabled in production." };
      }
      // Inside node_modules so the run folder resolves react, vitest… from the project.
      const dir = path.join(root, "node_modules", ".cache", "runner", randomUUID());
      const caseDir = path.join(dir, RUN_LAYOUT.caseDir);
      const started = Date.now();
      try {
        await mkdir(caseDir, { recursive: true });
        await writeFile(path.join(dir, "vitest.config.mjs"), await readFile(path.join(root, "runner-image", "vitest.config.mjs")));
        for (const [p, code] of Object.entries({ ...input.files, ...input.hiddenTests })) {
          const file = path.join(caseDir, relativeFileName(p));
          await mkdir(path.dirname(file), { recursive: true });
          await writeFile(file, code);
        }
        const vitest = path.join(root, "node_modules", ".bin", "vitest");
        const exit = await runWithTimeout(vitest, RUN_LAYOUT.vitestArgs(path.join(dir, "vitest.config.mjs"), RUN_LAYOUT.caseDir, path.join(dir, RUN_LAYOUT.reportFile)), dir, LIMITS.testRunSeconds * 1000);
        const durationMs = Date.now() - started;
        if (exit === "timeout") return { kind: "timeout", durationMs };
        let report: unknown;
        try {
          report = JSON.parse(await readFile(path.join(dir, RUN_LAYOUT.reportFile), "utf8"));
        } catch {
          // Vitest reports test files that crash or fail to load, so no report means Vitest
          // itself didn't run: our problem, not the learner's. Don't use up their attempt.
          return { kind: "infra_error", error: `vitest exited with ${exit} and wrote no report` };
        }
        return { kind: "ok", tasks: gradeVitestJson(report, input.tasks), durationMs };
      } catch (e) {
        return { kind: "infra_error", error: e instanceof Error ? e.message : String(e) };
      } finally {
        await rm(dir, { recursive: true, force: true }).catch(() => {});
      }
    },
  };
}

function runWithTimeout(cmd: string, args: string[], cwd: string, ms: number): Promise<number | "timeout"> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, stdio: "ignore", env: { ...process.env, CI: "1", NODE_ENV: "test" } });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      resolve("timeout");
    }, ms);
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      resolve(code ?? 1);
    });
  });
}
