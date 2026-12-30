import { describe, expect, test } from "vitest";
import { readFailure, readSyntaxError, taskCheck, visibleTaskIds, type CheckRun } from "./checks";
import { formatLogValue } from "./console-text";
import { parseDraft } from "./drafts";
import { DEFAULT_SIZES, parseWorkspaceView, sizePercent } from "./layout";
import { lineDiff } from "./line-diff";
import { runtimeFiles } from "./node-modules";
import { DEFAULT_SETTINGS, parseSettings } from "./settings";
import { textChange } from "./text-change";
import { splitTicket } from "./ticket";

describe("settings and layout", () => {
  test("nothing saved, or something broken, gives the defaults", () => {
    for (const raw of [null, "", "{", "[]", "null", '"x"']) {
      expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS);
      expect(parseWorkspaceView(raw)).toEqual({ layout: "split", sizes: DEFAULT_SIZES });
    }
  });
  test("keeps good values and replaces bad ones", () => {
    expect(parseSettings('{"fontSize":99,"vim":true,"wrap":"no"}')).toEqual({ ...DEFAULT_SETTINGS, fontSize: 22, vim: true });
    expect(parseWorkspaceView('{"layout":"focus","sizes":{"ticket":10,"preview":0.5,"output":"x"}}')).toEqual({
      layout: "focus",
      sizes: { ticket: 260, preview: 0.5, output: DEFAULT_SIZES.output },
    });
  });
  test("separator position runs from 0 to 100", () => {
    expect([sizePercent("ticket", 0), sizePercent("ticket", 440), sizePercent("ticket", 9999)]).toEqual([0, 50, 100]);
  });
});

describe("splitTicket", () => {
  test("reads the reporter, the report and the steps", () => {
    const t = splitTicket("**Zoya, on call · 9:47 pm · urgent**\n\n> It hangs.\n\n## Your task\n\n1. Fix it.\n");
    expect(t.reporter).toEqual({ name: "Zoya", role: "on call", time: "9:47 pm", urgent: true, initials: "ZO" });
    expect(t.report).toBe("> It hangs.");
    expect(t.steps).toBe("1. Fix it.");
  });
  test("a ticket written another way is kept whole", () => {
    const source = "**Note** that this has no byline.\n\nText";
    expect(splitTicket(source)).toEqual({ reporter: null, report: source, steps: null });
    expect(splitTicket("**Important**\n\nText").report).toBe("**Important**\n\nText");
  });
});

describe("checks", () => {
  const visible = visibleTaskIds({ "/a.test.js": 'test("task-1: a", f); it(`task-2: b`, f)' });
  const run = (tests: CheckRun["tests"], error: string | null = null): CheckRun => ({ tests, error });

  test("finds the tasks the practice checks cover", () => expect([...visible]).toEqual(["task-1", "task-2"]));
  test("a task only the hidden tests cover waits for submit", () => expect(taskCheck("task-3", null, visible)).toEqual({ state: "submit" }));
  test("passes only when every check for the task passes", () => {
    const pass = { name: "task-1: a", status: "pass" } as const;
    expect(taskCheck("task-1", run([pass]), visible)).toEqual({ state: "pass" });
    expect(taskCheck("task-1", run([pass, { name: "task-1: b", status: "fail", message: "Error: no" }]), visible)).toEqual({
      state: "fail",
      failure: { reason: "Error: no" },
    });
  });
  test("code that can't run fails its tasks and says why", () => {
    expect(taskCheck("task-1", run([], "SyntaxError: Unexpected token (3:4)\n  at x"), visible)).toEqual({
      state: "fail",
      failure: { reason: "SyntaxError: Unexpected token (3:4)" },
    });
  });
  test("shows expected and got", () => {
    const e = "\u001b[2mexpect(\u001b[22mreceived).toBe(expected) // Object.is equality\n\nExpected: \u001b[32m\"In cart: 2\"\u001b[39m\nReceived: \u001b[31m\"In cart: 1\"\u001b[39m\n    at x";
    expect(readFailure(e)).toEqual({ expected: '"In cart: 2"', got: '"In cart: 1"' });
    expect(readFailure("expect(jest.fn()).toHaveBeenCalledTimes(expected)\n\nExpected number of calls: 1\nReceived number of calls: 0")).toEqual({
      expected: "number of calls: 1",
      got: "number of calls: 0",
    });
    expect(readFailure("expect(received).toEqual(expected) // deep equality\n\n- Expected  - 1\n+ Received  + 1\n\n  Array [\n-   2,\n+   1,\n  ]")).toEqual({
      expected: "2,",
      got: "1,",
    });
    const missing = (text: string) =>
      `Unable to find an element with the text: ${text}. This could be because the text is broken up.\n\n<body>\n  <div>\n    <h2>\n      Masala chai\n    </h2>\n    <p\n      class="qty"\n    >\n      In cart: \n      1\n    </p>\n  </div>\n</body>`;
    expect(readFailure(missing("In cart: 2"))).toEqual({ expected: "In cart: 2", got: "In cart: 1" });
    expect(readFailure(missing("/^in cart: 2$/i"))).toEqual({ expected: "/^in cart: 2$/i", got: "In cart: 1" });
    expect(readFailure(missing("Sold out"))).toEqual({ expected: "Sold out", got: "not on the page" });
    expect(readFailure("Potential infinite loop: exceeded 100001 iterations. You can disable this check by…")).toEqual({
      reason: "A loop in your code never ends, so it was stopped.",
    });
    expect(readFailure(undefined)).toBeUndefined();
    expect(readSyntaxError("Cannot assign to read only property 'message' of object 'SyntaxError: /AddToCart.js: Unexpected token (9:18)\n\n  7 | x")).toBe(
      "AddToCart.js, line 9: Unexpected token",
    );
    expect(readSyntaxError("TypeError: x is not a function")).toBeNull();
  });
});

describe("console, drafts and text changes", () => {
  test("prints values the way a console does", () => {
    const loop: Record<string, unknown> = { a: 1 };
    loop.self = loop;
    expect(["hi", 1, null, undefined, [1, "a"], { a: { b: [2] } }, loop].map(formatLogValue)).toEqual([
      "hi",
      "1",
      "null",
      "undefined",
      '[1, "a"]',
      "{ a: { b: [2] } }",
      "{ a: 1, self: [Circular] }",
    ]);
  });
  test("a draft only restores editable files", () => {
    expect(parseDraft('{"/A.js":"a","/App.js":"x","/B.js":3}', ["/A.js", "/B.js"])).toEqual({ "/A.js": "a" });
  });
  test("textChange gives the smallest edit", () => {
    for (const [a, b] of [["abc", "abXc"], ["aaa", "aa"], ["", "x"], ["x", ""], ["foo bar", "foo  bar"]]) {
      const c = textChange(a, b)!;
      expect(a.slice(0, c.from) + c.insert + a.slice(c.to)).toBe(b);
    }
    expect(textChange("a", "a")).toBeNull();
    expect(textChange("foo bar", "foo  bar")!.insert).toBe(" ");
  });
  test("only Node.js labs get the stand-in modules", () => {
    expect(runtimeFiles("react")).toEqual({});
    expect(Object.keys(runtimeFiles("node"))).toContain("/node_modules/node:timers/promises.js");
  });
});

describe("lineDiff", () => {
  const show = (before: string, after: string, context?: number) =>
    lineDiff(before, after, context).parts.map((p) => p.map((l) => `${{ same: " ", old: "-", new: "+" }[l.kind]}${l.number}`).join(" "));

  test("removed lines come before added ones, with context around them", () => {
    expect(show("a\nb\nc\nd\ne\nf", "a\nb\nX\nY\nd\ne\nf", 1)).toEqual([" 2 -3 +3 +4  5"]);
    expect(lineDiff("a\nb", "a\nX\nY")).toMatchObject({ added: 2, removed: 1 });
  });
  test("changes far apart are separate parts; close ones share one, and no line shows twice", () => {
    const before = "1\n2\n3\n4\n5\n6\n7\n8\n9";
    expect(show(before, before.replace("1", "x").replace("9", "y"), 1)).toEqual(["-1 +1  2", " 8 -9 +9"]);
    expect(show(before, before.replace("4", "x").replace("6", "y"), 1)).toEqual([" 3 -4 +4  5 -6 +6  7"]);
  });
  test("lines only added, only removed, or nothing changed", () => {
    expect(show("a\nc", "a\nb\nc", 1)).toEqual([" 1 +2  3"]);
    expect(show("a\nb\nc", "a\nc", 1)).toEqual([" 1 -2  2"]);
    expect(lineDiff("a\nb", "a\nb")).toEqual({ added: 0, removed: 0, parts: [] });
  });
  test("two huge, unrelated files don't take long", () => {
    const many = (word: string) => Array.from({ length: 5000 }, (_, i) => `${word}${i}`).join("\n");
    expect(lineDiff(many("a"), many("b"))).toMatchObject({ added: 5000, removed: 5000 });
  });
});
