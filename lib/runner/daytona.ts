import "server-only";
import { Daytona, type Sandbox } from "@daytonaio/sdk";
import { gradeVitestJson } from "./vitest-results";
import { LIMITS, RUN_LAYOUT, relativeFileName, type RunInput, type RunResult, type Runner } from "./types";

/** Where the snapshot keeps package.json, node_modules and vitest.config.mjs (see scripts/runner-snapshot.ts). */
export const SANDBOX_WORKDIR = "/home/daytona/runner";

type Config = { apiKey: string; snapshot: string; target?: string };

/**
 * Runs the hidden tests in a fresh Daytona sandbox made from our snapshot: create, upload,
 * run Vitest, read its JSON report, delete. The sandbox has no network access and is
 * ephemeral, with a time-to-live as a backstop if our delete call never lands.
 */
export function createDaytonaRunner({ apiKey, snapshot, target }: Config): Runner {
  const daytona = new Daytona({ apiKey, target });

  async function runInSandbox(input: RunInput): Promise<RunResult> {
    const started = Date.now();
    let sandbox: Sandbox | undefined;
    try {
      try {
        sandbox = await daytona.create(
          {
            snapshot,
            networkBlockAll: true,
            ephemeral: true,
            autoStopInterval: 5,
            ttlMinutes: 10,
            labels: { app: "100xcoding", purpose: "submit" },
          },
          { timeout: 20 },
        );
        const caseDir = `${SANDBOX_WORKDIR}/${RUN_LAYOUT.caseDir}`;
        await sandbox.fs.uploadFiles(
          Object.entries({ ...input.files, ...input.hiddenTests }).map(([p, code]) => ({
            source: Buffer.from(code, "utf8"),
            destination: `${caseDir}/${relativeFileName(p)}`,
          })),
        );
      } catch (e) {
        return { kind: "infra_error", error: `sandbox setup failed: ${message(e)}` };
      }

      const report = `${SANDBOX_WORKDIR}/${RUN_LAYOUT.reportFile}`;
      const args = RUN_LAYOUT.vitestArgs(`${SANDBOX_WORKDIR}/vitest.config.mjs`, RUN_LAYOUT.caseDir, report).join(" ");
      // `timeout` ends a hung run (exit 124, or 137 if it had to kill it); the SDK's own
      // timeout is a little longer as a backstop.
      const command = `timeout -k 2 ${LIMITS.testRunSeconds} ./node_modules/.bin/vitest ${args}`;
      let exitCode: number;
      let output: string;
      try {
        const res = await sandbox.process.executeCommand(command, SANDBOX_WORKDIR, { CI: "1" }, LIMITS.testRunSeconds + 5);
        exitCode = res.exitCode;
        output = res.result ?? "";
      } catch (e) {
        return { kind: "infra_error", error: `running tests failed: ${message(e)}` };
      }
      const durationMs = Date.now() - started;
      if (exitCode === 124 || exitCode === 137) return { kind: "timeout", durationMs };

      let json: unknown;
      try {
        json = JSON.parse((await sandbox.fs.downloadFile(report)).toString("utf8"));
      } catch {
        // Vitest reports test files that crash or fail to load, so no report means Vitest
        // itself didn't run (a broken snapshot, say): our problem, not the learner's.
        return {
          kind: "infra_error",
          error: `vitest exited with ${exitCode} and wrote no report: ${stripAnsi(output).trim().slice(-600)}`,
        };
      }
      return { kind: "ok", tasks: gradeVitestJson(json, input.tasks), durationMs };
    } finally {
      // Always clean up, even after errors. The TTL deletes it if this fails too.
      await sandbox?.delete().catch((e) => console.error("[runner] sandbox delete failed", message(e)));
    }
  }

  return {
    name: "daytona",
    async run(input) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const overall = new Promise<RunResult>((resolve) => {
        timer = setTimeout(
          () => resolve({ kind: "infra_error", error: `run took longer than ${LIMITS.totalMs / 1000}s` }),
          LIMITS.totalMs,
        );
      });
      try {
        return await Promise.race([runInSandbox(input), overall]);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

function message(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}

function stripAnsi(s: string): string {
  return s.replace(/\u001b\[[0-9;]*m/g, "");
}
