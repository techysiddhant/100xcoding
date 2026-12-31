import { describe, expect, test } from "vitest";
import type { ChapterSummary } from "./content";
import type { Lab } from "./content/schema";
import { labProgress, type ChapterAttempts } from "./course";
import { currentLab, hasStarted, nextTicket, posterOf, topicsPractised, type LabQueue } from "./queue";

const lab = (slug: string, more: Partial<Lab> = {}) => ({ slug, title: `${slug}: a lab`, runtime: "react", ...more }) as Lab;
const chapter = (slug: string, topics: string[]) => ({ slug, topics }) as ChapterSummary;
const graded = (passed: number, used = 1): ChapterAttempts => ({ used, best: { passed, total: 3 }, running: false });

function queue(slug: string, attempts: Record<string, ChapterAttempts> | null): LabQueue {
  const chapters = [chapter("one", ["state", "keys"]), chapter("two", ["state", "async"])];
  return { lab: lab(slug), chapters, progress: attempts && labProgress(["one", "two"], new Map(Object.entries(attempts)), 3) };
}
const done = { one: graded(3), two: graded(3) };

describe("the queue", () => {
  test("next ticket: the first when signed out, the open one, none when complete", () => {
    expect(nextTicket(queue("a", null))?.slug).toBe("one");
    expect(nextTicket(queue("a", { one: graded(3) }))?.slug).toBe("two");
    expect(nextTicket(queue("a", done))).toBeNull();
  });
  test("a lab is started by a submit, even one still being graded", () => {
    expect(hasStarted(queue("a", null))).toBe(false);
    expect(hasStarted(queue("a", {}))).toBe(false);
    expect(hasStarted(queue("a", { one: { used: 0, best: null, running: true } }))).toBe(true);
  });
  test("the current lab: last submitted to, else started, else the first unfinished", () => {
    const [fresh, started, finished] = [queue("fresh", {}), queue("started", { one: graded(1) }), queue("finished", done)];
    expect(currentLab([fresh, started], "fresh")).toBe(fresh);
    expect(currentLab([fresh, started, finished], "finished")).toBe(started);
    expect(currentLab([finished, fresh], undefined)).toBe(fresh);
    expect(currentLab([finished], "finished")).toBeNull();
  });
  test("topics: solved ones once each, then what's ahead in this lab", () => {
    const l = queue("a", { one: graded(3), two: graded(1) });
    expect(topicsPractised([l], l)).toEqual([
      { topic: "state", practised: true },
      { topic: "keys", practised: true },
      { topic: "async", practised: false },
    ]);
  });
  test("a poster from lab.json, or a plain one", () => {
    const poster = { title: "React Bugs", colour: "#123456", art: "atom" };
    expect(posterOf(lab("x", { poster }))).toBe(poster);
    expect(posterOf(lab("x", { title: "Node.js: production outages", runtime: "node" }))).toEqual({ title: "Node.js", colour: "#0F5F47", art: "servers" });
  });
});
