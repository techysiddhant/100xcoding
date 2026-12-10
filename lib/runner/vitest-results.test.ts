import { describe, expect, it } from "vitest";
import { gradeVitestJson } from "./vitest-results";

const tasks = [
  { id: "task-1", title: "One" },
  { id: "task-2", title: "Two" },
  { id: "task-3", title: "Three" },
];

describe("gradeVitestJson", () => {
  it("passes a task only when every test for it passed", () => {
    const report = {
      testResults: [
        {
          status: "failed",
          assertionResults: [
            { title: "task-1: a", status: "passed" },
            { title: "task-2: a", status: "passed" },
            { title: "task-2: b", status: "failed", failureMessages: ["\u001b[31mAssertionError: expected 1 to be 2\u001b[39m\n    at x"] },
            { title: "task-3: a", status: "passed" },
          ],
        },
      ],
    };
    expect(gradeVitestJson(report, tasks)).toEqual([
      { id: "task-1", title: "One", passed: true, message: null },
      { id: "task-2", title: "Two", passed: false, message: "AssertionError: expected 1 to be 2" },
      { id: "task-3", title: "Three", passed: true, message: null },
    ]);
  });

  it("fails tasks with no tests, using the file's load error when there is one", () => {
    const report = {
      testResults: [{ status: "failed", message: "SyntaxError: Unexpected token (3:4)\nmore", assertionResults: [] }],
    };
    const graded = gradeVitestJson(report, tasks);
    expect(graded.every((t) => !t.passed)).toBe(true);
    expect(graded[0].message).toBe("SyntaxError: Unexpected token (3:4)");
  });

  it("ignores tests that don't name a task, and survives a malformed report", () => {
    const report = { testResults: [{ status: "passed", assertionResults: [{ title: "helper works", status: "passed" }] }] };
    expect(gradeVitestJson(report, tasks).map((t) => t.passed)).toEqual([false, false, false]);
    expect(gradeVitestJson(null, tasks)[0]).toMatchObject({ passed: false, message: "No test ran for this task." });
  });
});
