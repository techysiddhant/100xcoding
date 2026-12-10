import { describe, expect, it, vi } from "vitest";
import type { ChapterMeta } from "@/lib/content/schema";
import type { TaskResult } from "@/lib/db/schema";
import { createFakeRunner } from "@/lib/runner/fake";
import type { RunResult } from "@/lib/runner/types";
import { gradeSubmission, TIMED_OUT_MESSAGE, validateFiles, type GradeDeps } from "./grade";

const meta: ChapterMeta = {
  slug: "cart-142",
  ticket: "CART-142",
  title: "t",
  order: 1,
  summary: "s",
  topics: ["state"],
  editableFiles: ["/AddToCart.js"],
  tasks: [
    { id: "task-1", title: "One" },
    { id: "task-2", title: "Two" },
  ],
};
const starter = { "/App.js": "app", "/AddToCart.js": "starter" };

/** An in-memory store with the same rules as claimAttempt: one running at a time, `limit` done (0 = unlimited). */
function makeDeps(result?: RunResult, opts: { throws?: boolean; limit?: number } = {}) {
  const limit = opts.limit ?? 1;
  const rows = new Map<string, { status: string; tasks?: TaskResult[] }>();
  let seen: Record<string, string> | undefined;
  const deps: GradeDeps = {
    runner: createFakeRunner((input) => {
      seen = input.files;
      if (opts.throws) throw new Error("network down");
      return result ?? { kind: "ok", durationMs: 5, tasks: input.tasks.map((t) => ({ ...t, passed: t.id === "task-1", message: null })) };
    }),
    claim: vi.fn(async () => {
      const all = [...rows.values()];
      if (all.some((r) => r.status === "running")) return { refused: "running" as const };
      if (limit > 0 && all.filter((r) => r.status === "done").length >= limit) return { refused: "limit" as const };
      const id = `a${rows.size + 1}`;
      rows.set(id, { status: "running" });
      return { id };
    }),
    finish: vi.fn(async (id, tasks) => void rows.set(id, { status: "done", tasks })),
    release: vi.fn(async (id) => void rows.set(id, { status: "error" })),
    hiddenTests: async () => ({ "/x.hidden.test.js": "test" }),
  };
  /** The latest row, like "the attempt just made". */
  const last = () => [...rows.values()].at(-1);
  return { deps, rows, last, seenFiles: () => seen };
}

describe("validateFiles", () => {
  it("accepts exactly the editable files", () => {
    expect(validateFiles(meta, { "/AddToCart.js": "code" })).toEqual({ ok: true, files: { "/AddToCart.js": "code" } });
  });
  it("rejects other files, missing files, non-text and oversized files", () => {
    expect(validateFiles(meta, { "/AddToCart.js": "a", "/App.js": "b" }).ok).toBe(false);
    expect(validateFiles(meta, {}).ok).toBe(false);
    expect(validateFiles(meta, { "/AddToCart.js": 5 }).ok).toBe(false);
    expect(validateFiles(meta, { "/AddToCart.js": "x".repeat(101 * 1024) }).ok).toBe(false);
    expect(validateFiles(meta, null).ok).toBe(false);
  });
});

describe("gradeSubmission", () => {
  it("scores the attempt and overlays the learner's files on the starter", async () => {
    const { deps, last, seenFiles } = makeDeps();
    const res = await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "fixed" } }, deps);
    expect(res).toMatchObject({ status: "done", passed: 1, total: 2, timedOut: false });
    expect(seenFiles()).toEqual({ "/App.js": "app", "/AddToCart.js": "fixed" });
    expect(last()?.status).toBe("done");
    // The response never carries test messages.
    expect(JSON.stringify(res)).not.toContain("message");
  });

  it("refuses a submit once the limit is used", async () => {
    const { deps } = makeDeps();
    await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "a" } }, deps);
    expect(await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "b" } }, deps)).toEqual({ status: "no_attempts_left" });
  });

  it("allows as many submits as the limit, and any number when it's 0", async () => {
    const two = makeDeps(undefined, { limit: 2 });
    expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "a" } }, two.deps)).status).toBe("done");
    expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "b" } }, two.deps)).status).toBe("done");
    expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "c" } }, two.deps)).status).toBe("no_attempts_left");

    const unlimited = makeDeps(undefined, { limit: 0 });
    for (let i = 0; i < 5; i++) {
      expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": `v${i}` } }, unlimited.deps)).status).toBe("done");
    }
  });

  it("gives the attempt back when our side fails, so the learner can retry", async () => {
    const { deps, last } = makeDeps({ kind: "infra_error", error: "sandbox didn't start" });
    const onInfraError = vi.fn();
    expect(
      await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "a" } }, { ...deps, onInfraError }),
    ).toEqual({ status: "infra_error" });
    expect(last()?.status).toBe("error");
    expect(deps.claim).toHaveBeenCalledTimes(1);
    expect(onInfraError).toHaveBeenCalledWith(expect.stringContaining("sandbox didn't start"), expect.objectContaining({ chapter: meta.slug }));
    // The failed run didn't use the attempt.
    deps.runner = createFakeRunner();
    expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "a" } }, deps)).status).toBe("done");

    const thrown = makeDeps(undefined, { throws: true });
    expect((await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "a" } }, thrown.deps)).status).toBe("infra_error");
    expect(thrown.last()?.status).toBe("error");
  });

  it("uses the attempt when the learner's code times out, failing every task", async () => {
    const { deps, last } = makeDeps({ kind: "timeout", durationMs: 20_000 });
    const res = await gradeSubmission({ meta, starter, files: { "/AddToCart.js": "while(true){}" } }, deps);
    expect(res).toMatchObject({ status: "done", passed: 0, total: 2, timedOut: true });
    expect(last()?.tasks?.every((t) => t.message === TIMED_OUT_MESSAGE)).toBe(true);
  });

  it("rejects invalid files without claiming the attempt", async () => {
    const { deps } = makeDeps();
    expect((await gradeSubmission({ meta, starter, files: { "/App.js": "x" } }, deps)).status).toBe("invalid");
    expect(deps.claim).not.toHaveBeenCalled();
  });
});
