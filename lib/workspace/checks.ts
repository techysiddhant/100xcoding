import { taskIdOf } from "../content/schema";

/** One practice check's outcome, as Sandpack's test runner reports it. */
export type CheckResult = { name: string; status: "running" | "pass" | "fail"; message?: string };

export type CheckRun = {
  tests: CheckResult[];
  /** Set when a test file couldn't run at all (a syntax error, a bad import). */
  error: string | null;
};

/** Why a check failed: what it expected and what it got, or one plain line. */
export type Failure = { expected: string; got: string } | { reason: string };

/** A task's state from the practice checks. "submit" = only the hidden tests check it. */
export type TaskCheck = { state: "pending" | "pass" | "submit" } | { state: "fail"; failure?: Failure };

/** Task ids named by the practice checks' `test("task-n: …")` calls, read from their source. */
export function visibleTaskIds(tests: Record<string, string>): Set<string> {
  const ids = new Set<string>();
  for (const src of Object.values(tests)) {
    for (const m of src.matchAll(/\b(?:test|it)\(\s*["'`]([^"'`]+)["'`]/g)) {
      const id = taskIdOf(m[1]);
      if (id) ids.add(id);
    }
  }
  return ids;
}

export function taskCheck(taskId: string, run: CheckRun | null, visible: Set<string>): TaskCheck {
  // Only the hidden tests check this task, whatever the practice run does.
  if (!visible.has(taskId)) return { state: "submit" };
  if (!run) return { state: "pending" };
  const tests = run.tests.filter((t) => taskIdOf(t.name) === taskId);
  // A test file that fails to run reports no tests: its tasks fail.
  if (tests.length === 0) {
    return run.error === null ? { state: "pending" } : { state: "fail", failure: { reason: firstLine(run.error) ?? "Your code didn't run." } };
  }
  const failed = tests.find((t) => t.status === "fail");
  if (failed) return { state: "fail", failure: readFailure(failed.message) };
  return tests.every((t) => t.status === "pass") ? { state: "pass" } : { state: "pending" };
}

const MAX_LENGTH = 240;
const clean = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, "");

function firstLine(message: string): string | undefined {
  const line = clean(message).split("\n").find((l) => l.trim());
  return line?.trim().slice(0, MAX_LENGTH);
}

/** "AddToCart.js, line 9: Unexpected token", from a compiler's message. Null for any other error. */
export function readSyntaxError(message: string | undefined): string | null {
  const m = /SyntaxError: (?:\/?([^\s:]+): )?([\s\S]+?) \((\d+):\d+\)/.exec(clean(message ?? ""));
  if (!m) return null;
  return `${m[1] ? `${m[1]}, line` : "Line"} ${m[3]}: ${firstLine(m[2])}`;
}

/** Turns a test runner's error text into something to act on, without colours, stack or test code. */
export function readFailure(message: string | undefined): Failure | undefined {
  if (!message) return undefined;
  const text = clean(message);

  // The sandbox stops a loop after 100,001 rounds, and suggests a config file learners don't have.
  if (text.includes("Potential infinite loop")) return { reason: "A loop in your code never ends, so it was stopped." };

  // "Expected: 2" and "Received: 1", or "Expected number of calls: 1".
  const value = (word: "Expected" | "Received") => {
    const m = new RegExp(`^\\s*${word}( [^:\\n]*)?:[ \\t]*(\\S.*)$`, "m").exec(text);
    if (!m) return null;
    const label = m[1]?.trim();
    return `${label ? `${label}: ` : ""}${m[2].trim()}`.slice(0, MAX_LENGTH);
  };
  const expected = value("Expected");
  const got = value("Received");
  if (expected && got) return { expected, got };

  // Testing Library: "Unable to find an element with the text: In cart: 2. This could be…", then the page's HTML.
  const missing = /Unable to find an element with the text: ([\s\S]+?)\. This could be/.exec(text);
  if (missing) return { expected: missing[1].trim().slice(0, MAX_LENGTH), got: closestText(missing[1], text) ?? "not on the page" };

  // A diff of two objects: "- Expected", "+ Received", then lines marked - and +.
  if (/^\s*- Expected/m.test(text) && /^\s*\+ Received/m.test(text)) {
    const side = (sign: string, header: RegExp) =>
      text
        .split("\n")
        .filter((l) => l.startsWith(sign) && !header.test(l))
        .map((l) => l.slice(1).trim())
        .join(" ")
        .slice(0, MAX_LENGTH);
    const minus = side("-", /^- Expected/);
    const plus = side("+", /^\+ Received/);
    if (minus || plus) return { expected: minus || "nothing here", got: plus || "nothing" };
  }

  const reason = firstLine(text);
  return reason ? { reason } : undefined;
}

/** The text on the page (as HTML in the message) that starts the same way as the one looked for. */
function closestText(wanted: string, message: string): string | null {
  const plain = wanted.trim().replace(/^\/\^?|\$?\/[a-z]*$/g, "").toLowerCase();
  const html = message.slice(Math.max(0, message.indexOf("<")));
  let best: string | null = null;
  let shared = 3; // fewer letters in common is chance
  // One element's text can span lines: "In cart: " and "1".
  for (const [, inner] of html.matchAll(/>([^<>]+)</g)) {
    const found = inner.replace(/\s+/g, " ").trim();
    let n = 0;
    while (n < plain.length && plain[n] === found[n]?.toLowerCase()) n++;
    if (n > shared) [best, shared] = [found, n];
  }
  return best?.slice(0, MAX_LENGTH) ?? null;
}
