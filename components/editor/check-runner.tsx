"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, type Ref } from "react";
import { useSandpackClient } from "@codesandbox/sandpack-react";
import { readSyntaxError, type CheckResult, type CheckRun } from "@/lib/workspace/checks";

export type RunnerHandle = {
  /** Run the practice checks against the code on screen, plus any files changed a moment ago. */
  run: (changed?: Record<string, string>) => void;
};

const MAX_RETRIES = 5;
const RETRY_MS = 400;

/** What the sandbox tells us. Sandpack's own types leave the test events out. */
type Message = {
  type: string;
  firstLoad?: boolean;
  action?: string;
  message?: string;
  event?: string;
  path?: string;
  error?: { message?: string };
  test?: { name: string; path: string; blocks: string[]; status: string; errors?: { message?: string }[] };
};

/**
 * Runs the practice checks in a hidden sandbox and reports how each one went. Learners never
 * see the checks' code. (Sandpack's own test panel re-runs on every edit with no way to stop
 * it later, and can crash while rendering a half-finished run.)
 */
export function CheckRunner({
  ref,
  auto,
  runOnOpen,
  onLoading,
  onReady,
  onStart,
  onFinish,
}: {
  ref?: Ref<RunnerHandle>;
  /** Run again whenever the code changes. */
  auto: boolean;
  /** Run once as soon as it's ready, even with `auto` off. */
  runOnOpen: boolean;
  /** A new sandbox is opening. `willRun`: it runs the checks once it's ready, whatever `auto` says. */
  onLoading: (willRun: boolean) => void;
  onReady: () => void;
  onStart: () => void;
  onFinish: (run: CheckRun) => void;
}) {
  const { sandpack, getClient, iframe, listen } = useSandpackClient();
  /** Files to compile before the next run: set by Run, so it never checks older code. */
  const queued = useRef<Record<string, string> | null>(null);
  const runAfterCompile = useRef(runOnOpen);
  /** The test runner starts a moment after the first compile and ignores anything sent before. */
  const ready = useRef(false);
  /** Asks again after an empty answer: how many times so far, and the timer. */
  const retry = useRef<{ count: number; timer?: number }>({ count: 0 });
  const found = useRef<{ tests: Map<string, CheckResult>; error: string | null }>({ tests: new Map(), error: null });

  /** Code that doesn't compile fails every check with the sandbox's own jargon; this says where the mistake is. */
  const syntaxError = useRef<string | null>(null);

  function compileQueued() {
    const client = getClient();
    if (!queued.current || !client || client.status !== "done") return;
    const changed = queued.current;
    queued.current = null;
    runAfterCompile.current = true;
    client.updateSandbox({
      files: { ...sandpack.files, ...Object.fromEntries(Object.entries(changed).map(([p, code]) => [p, { ...sandpack.files[p], code }])) },
      template: sandpack.environment,
    });
  }

  function startTests() {
    found.current = { tests: new Map(), error: null };
    onStart();
    // "run-all-tests" is the sandbox's own message; Sandpack's types don't list it.
    (getClient() as { dispatch: (m: unknown) => void } | null)?.dispatch({ type: "run-all-tests" });
  }

  const onMessage = useEffectEvent((message: Message) => {
    if (message.type === "start") {
      // The sandbox sometimes reloads itself after a change, and its test runner starts over.
      if (message.firstLoad) ready.current = false;
      syntaxError.current = null;
      window.clearTimeout(retry.current.timer);
    }
    if (message.type === "action" && message.action === "show-error") syntaxError.current ??= readSyntaxError(message.message);
    const started = message.type === "test" && message.event === "initialize_tests";
    if (started) {
      ready.current = true;
      onReady();
    }
    if (message.type === "done" || started) {
      if (!ready.current) return;
      if (queued.current) return compileQueued();
      if (!auto && !runAfterCompile.current) return;
      runAfterCompile.current = false;
      retry.current.count = 0;
      return startTests();
    }
    if (message.type !== "test") return;
    const run = found.current;
    switch (message.event) {
      case "total_test_start":
        found.current = { tests: new Map(), error: null };
        break;
      case "file_error":
        run.error ??= message.error?.message ?? "Your code didn't run.";
        break;
      case "test_end":
        if (message.test) {
          const { name, path, blocks, status, errors } = message.test;
          run.tests.set([path, ...blocks, name].join("\n"), {
            name,
            status: status === "pass" ? "pass" : "fail",
            message: errors?.[0]?.message,
          });
        }
        break;
      case "total_test_end": {
        // Just after an edit the sandbox can report no tests at all, while it's still reloading.
        // Ask again: after the next compile, or in a moment if there isn't one.
        if (run.tests.size === 0 && run.error === null && retry.current.count < MAX_RETRIES) {
          runAfterCompile.current = true;
          window.clearTimeout(retry.current.timer);
          retry.current.count++;
          retry.current.timer = window.setTimeout(startTests, RETRY_MS);
          return;
        }
        runAfterCompile.current = false;
        const wrong = syntaxError.current;
        const tests = [...run.tests.values()].map((t) => (wrong && t.status === "fail" ? { ...t, message: wrong } : t));
        onFinish({ tests, error: run.error && (wrong ?? run.error) });
        break;
      }
    }
  });

  const onOpen = useEffectEvent(() => onLoading(runAfterCompile.current || queued.current !== null));

  useEffect(() => {
    // Also runs when the learner comes back to the page, with a new sandbox.
    ready.current = false;
    onOpen();
    const stop = listen((message) => onMessage(message as Message));
    const pending = retry.current;
    return () => {
      stop();
      window.clearTimeout(pending.timer);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(ref, () => ({
    run(changed = {}) {
      queued.current = changed;
      onStart();
      compileQueued(); // if it's busy, the next "done" picks this up
    },
  }));

  return (
    <div className="hidden">
      <iframe ref={iframe} title="Practice checks" aria-hidden tabIndex={-1} />
    </div>
  );
}
