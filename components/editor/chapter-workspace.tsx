"use client";

import { Component, useEffect, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
  SandpackTests,
  useSandpack,
} from "@codesandbox/sandpack-react";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  CircleIcon,
  Loader2Icon,
  PlayIcon,
  RotateCcwIcon,
  TrophyIcon,
  XCircleIcon,
} from "lucide-react";
import type { ChapterSummary } from "@/lib/content";
import { taskIdOf } from "@/lib/content/schema";
import type { ChapterProgress } from "@/lib/course";
import type { Attempt } from "@/lib/submissions";
import { SubmissionsList } from "./submissions-list";
import { SubmitControl } from "./submit-control";

type Specs = Parameters<NonNullable<ComponentProps<typeof SandpackTests>["onComplete"]>>[0];
type Spec = Specs[string];
type Describe = Spec["describes"][string];
type Test = Spec["tests"][string];

/** From the practice checks: pass/fail (with a short reason); "submit" = only the hidden tests check it. */
type TaskCheck = { state: "pending" | "pass" | "fail" | "submit"; reason?: string };

const TEST_DEPENDENCIES = {
  "@testing-library/react": "16.1.0",
  "@testing-library/dom": "10.4.0",
};

export type ChapterNav = { href: string; label: string } | null;

type Props = {
  userId: string;
  meta: ChapterSummary;
  files: Record<string, string>;
  tests: Record<string, string>;
  /** The learner's graded submits for this chapter, newest first. */
  attempts: Attempt[];
  progress: ChapterProgress;
  /** The next chapter, shown once this one is complete. Null on the last chapter. */
  next: ChapterNav;
  /** Where to go when the whole lab is complete (the lab page). */
  labHref: string;
  labComplete: boolean;
};

const subscribeNothing = () => () => {};

/** Drafts live in localStorage, so the editor only mounts in the browser. */
export function ChapterWorkspace(props: Props) {
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  if (!mounted) return <div className="h-full min-h-160 animate-pulse bg-white/2 lg:min-h-0" aria-hidden />;
  return <Editor {...props} />;
}

/** Labs that were renamed: new slug → old slug, so drafts saved under the old name still load. */
const RENAMED_LABS: Record<string, string> = { "react-real-bugs": "react" };

const draftKey = (userId: string, labSlug: string, chapterSlug: string) => `100x:draft:${userId}:${labSlug}:${chapterSlug}`;

/** Move drafts saved under a lab's old slug to its new key (once; the new key wins if both exist). */
function adoptRenamedDrafts(userId: string, labSlug: string, chapterSlug: string) {
  const old = RENAMED_LABS[labSlug];
  if (!old) return;
  try {
    const oldKey = draftKey(userId, old, chapterSlug);
    const saved = window.localStorage.getItem(oldKey);
    if (saved === null) return;
    const newKey = draftKey(userId, labSlug, chapterSlug);
    if (window.localStorage.getItem(newKey) === null) window.localStorage.setItem(newKey, saved);
    window.localStorage.removeItem(oldKey);
  } catch {
    // Storage can be unavailable (private mode, quota): the drafts just don't carry over.
  }
}

function readDrafts(key: string, editable: string[]): Record<string, string> {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(editable.flatMap((p) => (typeof saved[p] === "string" ? [[p, saved[p]]] : [])));
  } catch {
    return {};
  }
}

function Editor(props: Props) {
  const { userId, meta, files, tests, attempts } = props;
  const storageKey = draftKey(userId, meta.labSlug, meta.slug);
  const editable = meta.editableFiles;
  const active = meta.activeFile ?? editable[0];
  // Open on the latest submitted code unless this browser has newer edits.
  const latest = attempts.find((a) => a.status === "done");
  const submitted = latest?.status === "done" ? latest.files : {};
  const [drafts, setDrafts] = useState(() => {
    adoptRenamedDrafts(userId, meta.labSlug, meta.slug);
    return { ...submitted, ...readDrafts(storageKey, editable) };
  });
  const [version, setVersion] = useState(0);

  const sandpackFiles = {
    ...Object.fromEntries(
      Object.entries(files).map(([p, code]) => [
        p,
        { code: drafts[p] ?? code, readOnly: !editable.includes(p), active: p === active },
      ]),
    ),
    // The practice checks run in the browser to tick tasks off, but learners never see them:
    // they aren't in visibleFiles, and the test panel stays hidden.
    ...Object.fromEntries(Object.entries(tests).map(([p, code]) => [p, { code, readOnly: true, hidden: true }])),
  };
  // Editable files first, then the rest of the app.
  const visibleFiles = [...editable, ...Object.keys(files).filter((p) => !editable.includes(p))];

  function reset() {
    if (!window.confirm("Throw away your changes and go back to the starter code?")) return;
    window.localStorage.removeItem(storageKey);
    setDrafts({}); // the starter, not a submission: that's what "reset" promises
    setVersion((v) => v + 1);
  }

  return (
    <SandpackProvider
      key={version}
      template="react"
      theme="dark"
      files={sandpackFiles}
      customSetup={{ dependencies: TEST_DEPENDENCIES }}
      options={{ visibleFiles, activeFile: active }}
      className="h-full"
      style={{ height: "100%" }}
    >
      <Workspace {...props} storageKey={storageKey} visible={visibleTaskIds(tests)} onReset={reset} />
    </SandpackProvider>
  );
}

function Workspace({
  storageKey,
  meta,
  attempts,
  progress,
  next,
  labHref,
  labComplete,
  visible,
  onReset,
}: Props & { storageKey: string; visible: Set<string>; onReset: () => void }) {
  const [tab, setTab] = useState<"tasks" | "submissions">("tasks");
  const [results, setResults] = useState<Specs | null>(null);
  /** Bumped by Run: a fresh test runner runs every check once more. */
  const [runKey, setRunKey] = useState(0);
  const [ranAt, setRanAt] = useState<number | null>(null);
  useSaveDrafts(storageKey, meta.editableFiles);

  const checks = meta.tasks.map((t) => ({ ...t, check: taskCheck(t.id, results, visible) }));
  const checkable = checks.filter((t) => t.check.state !== "submit");
  const passing = checkable.filter((t) => t.check.state === "pass").length;

  function run() {
    setResults(null);
    setRunKey((k) => k + 1);
    setRanAt(Date.now());
    setTab("tasks");
  }

  return (
    <div className="flex h-full min-h-160 flex-col lg:min-h-0">
      <SandpackLayout className="min-h-0 flex-1 rounded-none! border-0!">
        <SandpackCodeEditor showLineNumbers showTabs showRunButton={false} wrapContent className="min-h-96 lg:min-h-0" style={{ height: "100%" }} />
        <div className="flex h-full min-h-96 min-w-0 flex-1 basis-0 flex-col bg-zinc-950 lg:min-h-0">
          <p className="border-b border-white/10 px-4 py-2 text-xs font-medium text-white/60">Preview</p>
          <div className="relative min-h-0 flex-1">
            <SandpackPreview showOpenInCodeSandbox={false} className="h-full" style={{ height: "100%" }} />
            <RemountOnError>
              <SandpackTests
                key={runKey}
                // Sandpack calls this while it renders; defer the update so React doesn't warn.
                onComplete={(specs) => queueMicrotask(() => setResults(specs))}
                showVerboseButton={false}
                className="hidden!"
                style={{ height: "100%" }}
              />
            </RemountOnError>
          </div>
        </div>
      </SandpackLayout>

      {/* The console: like LeetCode's, Run checks your code for free, Submit grades it. */}
      <section aria-label="Console" className="flex h-64 shrink-0 flex-col border-t border-white/10 bg-zinc-950">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
          <div role="tablist" className="flex gap-1">
            <ConsoleTab selected={tab === "tasks"} onClick={() => setTab("tasks")}>
              Tasks{" "}
              <span className="text-white/40">
                {results ? `${passing}/${checkable.length}` : <Loader2Icon className="inline size-3 animate-spin" />}
              </span>
            </ConsoleTab>
            <ConsoleTab selected={tab === "submissions"} onClick={() => setTab("submissions")}>
              Submissions <span className="text-white/40">{attempts.length}</span>
            </ConsoleTab>
          </div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onReset}
              title="Reset to the starter code"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-white/60 hover:bg-white/5 hover:text-white"
            >
              <RotateCcwIcon className="size-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={run}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 hover:bg-white/15"
            >
              <PlayIcon className="size-3.5" /> Run
            </button>
            <SubmitControl
              labSlug={meta.labSlug}
              chapterSlug={meta.slug}
              editableFiles={meta.editableFiles}
              progress={progress}
              onSubmitted={() => setTab("submissions")}
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {progress.status === "complete" ? <CompleteBanner progress={progress} next={next} labHref={labHref} labComplete={labComplete} /> : null}
          {tab === "tasks" ? (
            <TaskChecks checks={checks} running={!results} ranAt={ranAt} />
          ) : (
            <SubmissionsList attempts={attempts} progress={progress} />
          )}
        </div>
      </section>
    </div>
  );
}

function ConsoleTab({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-xs font-medium ${selected ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`}
    >
      {children}
    </button>
  );
}

function CompleteBanner({
  progress,
  next,
  labHref,
  labComplete,
}: {
  progress: ChapterProgress;
  next: ChapterNav;
  labHref: string;
  labComplete: boolean;
}) {
  const best = progress.best;
  return (
    <div
      className={`mb-3 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 ring-1 ${
        progress.solved ? "bg-emerald-500/10 ring-emerald-500/30" : "bg-white/5 ring-white/15"
      }`}
    >
      {labComplete ? <TrophyIcon className="size-5 text-amber-300" /> : <CheckCircle2Icon className="size-5 text-emerald-400" />}
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-white">{labComplete ? "Lab complete" : "Chapter complete"}</p>
        <p className="text-xs text-white/60">
          {progress.solved
            ? `Every task passed${best ? ` (${best.passed}/${best.total})` : ""}.`
            : `Best submit: ${best?.passed ?? 0}/${best?.total ?? 0} tasks. No submits left, so you can move on.`}{" "}
          &ldquo;Why it broke&rdquo; is open on the left.
        </p>
      </div>
      {next ? (
        <Link
          href={next.href}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand/90"
        >
          {next.label} <ArrowRightIcon className="size-3.5" />
        </Link>
      ) : (
        <Link
          href={labHref}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand/90"
        >
          Back to the lab <ArrowRightIcon className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

function TaskChecks({
  checks,
  running,
  ranAt,
}: {
  checks: { id: string; title: string; check: TaskCheck }[];
  running: boolean;
  ranAt: number | null;
}) {
  return (
    <div>
      <p className="mb-2 text-xs text-white/50">
        {running
          ? "Running your code against the practice checks…"
          : ranAt
            ? "Run finished. These checks are free; Submit runs the full hidden tests."
            : "Checked as you type. Press Run any time; Submit runs the full hidden tests."}
      </p>
      <ol className="space-y-2" aria-label="Tasks">
        {checks.map((t, i) => (
          <li key={t.id} className="text-sm">
            <div className="flex items-start gap-2">
              <TaskIcon state={running && t.check.state !== "submit" ? "pending" : t.check.state} />
              <span className="text-white/40 tabular-nums">{i + 1}.</span>
              <span className={t.check.state === "pass" && !running ? "text-white" : "text-white/75"}>{t.title}</span>
              <span className="ml-auto shrink-0 text-xs">
                {t.check.state === "submit" ? (
                  <span className="text-white/40">checked on submit</span>
                ) : running ? null : t.check.state === "pass" ? (
                  <span className="text-emerald-300">passing</span>
                ) : t.check.state === "fail" ? (
                  <span className="text-red-300">failing</span>
                ) : null}
              </span>
            </div>
            {!running && t.check.state === "fail" && t.check.reason ? (
              <p className="mt-1 ml-11 rounded-md bg-red-500/5 px-2 py-1 font-mono text-xs break-words text-red-200/80">
                {t.check.reason}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

function TaskIcon({ state }: { state: TaskCheck["state"] }) {
  const cls = "mt-0.5 size-4 shrink-0";
  if (state === "pass") return <CheckCircle2Icon className={`${cls} text-emerald-400`} aria-label="passing" />;
  if (state === "fail") return <XCircleIcon className={`${cls} text-red-400`} aria-label="failing" />;
  if (state === "submit") return <CircleDashedIcon className={`${cls} text-white/40`} aria-label="checked on submit" />;
  return <CircleIcon className={`${cls} text-white/30`} aria-label="not run yet" />;
}

/**
 * Sandpack sometimes holds a half-built spec (tests but no `describes`, or the other way
 * round) when a run's events arrive for a file it has just dropped, so both may be missing.
 */
function allTests(d: Partial<Describe>, out: Test[] = []): Test[] {
  out.push(...Object.values(d.tests ?? {}));
  for (const child of Object.values(d.describes ?? {})) allTests(child, out);
  return out;
}

/** Task ids named by the practice checks' `test("task-n: …")` calls, read from their source. */
function visibleTaskIds(tests: Record<string, string>): Set<string> {
  const ids = new Set<string>();
  for (const src of Object.values(tests)) {
    for (const m of src.matchAll(/\b(?:test|it)\(\s*["'`]([^"'`]+)["'`]/g)) {
      const id = taskIdOf(m[1]);
      if (id) ids.add(id);
    }
  }
  return ids;
}

/** The first line of a failure, without colours or stack: enough to act on, no test code. */
function shortReason(message: unknown): string | undefined {
  if (typeof message !== "string") return undefined;
  const line = message.replace(/\u001b\[[0-9;]*m/g, "").split("\n").find((l) => l.trim());
  return line ? line.trim().slice(0, 240) : undefined;
}

function taskCheck(taskId: string, results: Specs | null, visible: Set<string>): TaskCheck {
  // Only the hidden tests check this task, whatever the practice run does.
  if (!visible.has(taskId)) return { state: "submit" };
  if (!results) return { state: "pending" };
  const specs = Object.values(results);
  const tests = specs.flatMap((s) => allTests(s)).filter((t) => taskIdOf(t.name) === taskId);
  // A test file that fails to run (syntax error, bad import) reports no tests: its tasks fail.
  if (tests.length === 0) {
    const broken = specs.find((s) => s.error);
    return broken
      ? { state: "fail", reason: shortReason((broken.error as { message?: unknown } | undefined)?.message) ?? "Your code didn't run." }
      : { state: "pending" };
  }
  const failed = tests.find((t) => t.status === "fail");
  if (failed) return { state: "fail", reason: shortReason((failed.errors[0] as { message?: unknown } | undefined)?.message) };
  return tests.every((t) => t.status === "pass") ? { state: "pass" } : { state: "pending" };
}

/**
 * SandpackTests can crash rendering that same half-built spec. Start it afresh (it re-runs
 * the checks) instead of taking the whole page down; give up after a few tries.
 */
class RemountOnError extends Component<{ children: ReactNode }, { attempt: number; crashed: boolean }> {
  state = { attempt: 0, crashed: false };
  static getDerivedStateFromError() {
    return { crashed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[practice checks] Sandpack's test panel crashed; restarting it.", error);
    if (this.state.attempt < 5) this.setState((s) => ({ attempt: s.attempt + 1, crashed: false }));
  }
  render() {
    if (this.state.crashed) {
      return this.state.attempt >= 5 ? (
        <p className="p-4 text-xs text-amber-300">Task checks stopped working. Reload the page to run them again.</p>
      ) : null;
    }
    return <div key={this.state.attempt} className="contents">{this.props.children}</div>;
  }
}

/** Saves the learner's edits to localStorage as they type. */
function useSaveDrafts(storageKey: string, editable: string[]) {
  const { sandpack } = useSandpack();
  const snapshot = JSON.stringify(Object.fromEntries(editable.map((p) => [p, sandpack.files[p]?.code ?? ""])));
  useEffect(() => {
    const id = window.setTimeout(() => window.localStorage.setItem(storageKey, snapshot), 400);
    return () => window.clearTimeout(id);
  }, [storageKey, snapshot]);
}
