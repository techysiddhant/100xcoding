import type { RunInput, RunResult, Runner } from "./types";

/** Fixed results, for tests and for working on the UI without running anything. */
export function createFakeRunner(result?: (input: RunInput) => RunResult): Runner {
  return {
    name: "fake",
    async run(input) {
      if (result) return result(input);
      return {
        kind: "ok",
        durationMs: 1,
        tasks: input.tasks.map((t) => ({ ...t, passed: true, message: null })),
      };
    },
  };
}
