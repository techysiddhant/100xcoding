import "server-only";
import { env } from "@/lib/env";
import { createDaytonaRunner } from "./daytona";
import { createFakeRunner } from "./fake";
import { createLocalRunner } from "./local";
import type { Runner } from "./types";

export type { RunInput, RunResult, Runner } from "./types";

let runner: Runner | undefined;

/** The runner for graded submits, chosen by RUNNER (see lib/env.ts). */
export function getRunner(): Runner {
  if (runner) return runner;
  const kind = env.RUNNER ?? (env.DAYTONA_API_KEY ? "daytona" : process.env.NODE_ENV === "production" ? "daytona" : "local");
  if (kind === "daytona") {
    if (!env.DAYTONA_API_KEY || !env.DAYTONA_SNAPSHOT) {
      // Fail each submit as "our side" (attempt not used) rather than crashing the app.
      runner = createFakeRunner(() => ({ kind: "infra_error", error: "DAYTONA_API_KEY and DAYTONA_SNAPSHOT must be set" }));
    } else {
      runner = createDaytonaRunner({ apiKey: env.DAYTONA_API_KEY, snapshot: env.DAYTONA_SNAPSHOT, target: env.DAYTONA_TARGET || undefined });
    }
  } else if (kind === "local") {
    runner = createLocalRunner();
  } else {
    runner = createFakeRunner();
  }
  return runner;
}
