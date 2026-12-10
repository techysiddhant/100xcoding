import { describe, expect, it } from "vitest";
import { isChapterComplete, labProgress, type ChapterAttempts } from "./course";

const slugs = ["c1", "c2", "c3"];
const attempt = (passed: number, total: number, used = 1): ChapterAttempts => ({ used, best: { passed, total }, running: false });

describe("isChapterComplete", () => {
  it("is complete when a submit passed every task", () => {
    expect(isChapterComplete(attempt(3, 3), 5)).toBe(true);
  });
  it("is complete when the submits run out, even with failures", () => {
    expect(isChapterComplete(attempt(1, 3, 1), 1)).toBe(true);
    expect(isChapterComplete(attempt(1, 3, 1), 2)).toBe(false);
  });
  it("never runs out with an unlimited limit", () => {
    expect(isChapterComplete(attempt(1, 3, 40), 0)).toBe(false);
  });
});

describe("labProgress", () => {
  it("opens only the first chapter for a new learner", () => {
    const p = labProgress(slugs, new Map(), 1);
    expect([...p.chapters.values()].map((c) => c.status)).toEqual(["open", "locked", "locked"]);
    expect(p.next).toBe("c1");
    expect(p.completed).toBe(0);
  });

  it("unlocks the next chapter once one is complete", () => {
    const p = labProgress(slugs, new Map([["c1", attempt(2, 3)]]), 1);
    expect([...p.chapters.values()].map((c) => c.status)).toEqual(["complete", "open", "locked"]);
    expect(p.next).toBe("c2");
  });

  it("keeps a chapter open while submits remain, and counts them down", () => {
    const p = labProgress(slugs, new Map([["c1", attempt(2, 3, 1)]]), 3);
    const c1 = p.chapters.get("c1")!;
    expect(c1.status).toBe("open");
    expect(c1.left).toBe(2);
    expect(c1.canSubmit).toBe(true);
    expect(p.chapters.get("c2")!.status).toBe("locked");
  });

  it("completes the lab when every chapter is complete", () => {
    const all = new Map(slugs.map((s) => [s, attempt(3, 3)]));
    const p = labProgress(slugs, all, 1);
    expect(p.complete).toBe(true);
    expect(p.next).toBeNull();
  });

  it("doesn't allow a submit on a locked chapter, with none left, or while one is running", () => {
    const p = labProgress(slugs, new Map([["c1", { used: 0, best: null, running: true }]]), 1);
    expect(p.chapters.get("c1")!.canSubmit).toBe(false);
    expect(p.chapters.get("c2")!.canSubmit).toBe(false);
    const used = labProgress(slugs, new Map([["c1", attempt(3, 3)]]), 1);
    expect(used.chapters.get("c1")!.canSubmit).toBe(false);
  });

  it("never locks a chapter the learner already reached when the limit goes up", () => {
    // Limit was 1: c1 and c2 failed and ran out, c3 has a submit too.
    const attempts = new Map([
      ["c1", attempt(1, 3)],
      ["c2", attempt(0, 3)],
      ["c3", attempt(1, 3)],
    ]);
    expect(labProgress(slugs, attempts, 1).complete).toBe(true);
    // Raised to 2: every chapter has a submit left, so all reopen, and none is locked.
    const p = labProgress(slugs, attempts, 2);
    expect([...p.chapters.values()].map((c) => c.status)).toEqual(["open", "open", "open"]);
    expect(p.next).toBe("c1");
  });

  it("still locks chapters past the furthest one reached", () => {
    const p = labProgress(slugs, new Map([["c1", attempt(1, 3, 1)]]), 3);
    expect(p.chapters.get("c1")!.status).toBe("open");
    expect(p.chapters.get("c2")!.status).toBe("locked");
  });
});
