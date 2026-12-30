"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { Menu } from "@base-ui/react/menu";
import { SandpackLayout, SandpackProvider, useSandpack } from "@codesandbox/sandpack-react";
import { AlignLeftIcon, AppWindowIcon, CodeIcon, ColumnsIcon, DiffIcon, LockIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import type { ChapterSummary } from "@/lib/content";
import type { LabRuntime } from "@/lib/content/schema";
import type { ChapterProgress } from "@/lib/course";
import type { Attempt } from "@/lib/submissions";
import { taskCheck, visibleTaskIds, type CheckRun } from "@/lib/workspace/checks";
import { draftKey, openingCode, readStored, store } from "@/lib/workspace/drafts";
import { parseWorkspaceView, type Layout, type PanelKey } from "@/lib/workspace/layout";
import { parseSettings, type EditorSettings } from "@/lib/workspace/settings";
import type { Reporter } from "@/lib/workspace/ticket";
import { ChapterFrame } from "./chapter-frame";
import { ChapterHeader, type HeaderInfo } from "./chapter-header";
import { ConfirmDialog } from "./confirm-dialog";
import { CheckRunner, type RunnerHandle } from "./check-runner";
import { CodeEditor, type Cursor, type EditorHandle } from "./code-editor";
import { formatCode } from "./format";
import { OutputPanel, type OutputTab } from "./output-panel";
import { PanelHandle } from "./panel-handle";
import { PreviewPanel } from "./preview-panel";
import { SANDBOX_ANCHOR, SANDBOX_SETUP, SANDBOX_THEME, sandboxFiles } from "./sandbox";
import { SettingsMenu } from "./settings-menu";
import type { GradedAttempt } from "./submissions-list";
import { SubmitControl } from "./submit-control";
import { TicketBody } from "./task-list";
import { TicketPanel, type ChapterNav, type LeftTab } from "./ticket-panel";
import { focusRing, popup, quietButton, toggle, toolButton } from "./ui";

export type TicketParts = { reporter: Reporter | null; report: ReactNode; steps: ReactNode };

type Props = {
  userId: string;
  header: HeaderInfo;
  meta: ChapterSummary;
  runtime: LabRuntime;
  files: Record<string, string>;
  /** The practice checks. They run in the browser to tick tasks off, but learners never see them. */
  tests: Record<string, string>;
  ticket: TicketParts;
  why: ReactNode | null;
  /** The learner's graded submits for this chapter, newest first. */
  attempts: Attempt[];
  progress: ChapterProgress;
  /** The next chapter, shown once this one is complete. Null on the last chapter. */
  next: ChapterNav;
  /** Where to go when the whole lab is complete (the lab page). */
  labHref: string;
  labComplete: boolean;
};

const VIEW_KEY = "100x:workspace";
const SETTINGS_KEY = "100x:editor-settings";
/** Once the sandbox runs their code, a run that takes this long is probably stuck in an endless loop of theirs. */
const SLOW_RUN_MS = 10_000;
/** A download gets longer. After a reload, a sandbox that froze earlier can also keep the new one from loading. */
const SLOW_LOAD_MS = 20_000;
/** How long a stuck sandbox stays gone before its replacement opens. Chrome holds on to its process for about 10 seconds. */
const REPLACE_MS = 12_000;

const subscribeNothing = () => () => {};

/** Drafts and settings live in localStorage, so the editor only mounts in the browser. */
export function ChapterWorkspace(props: Props) {
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  if (!mounted) return <ChapterFrame header={props.header} ticket={<TicketBody {...props.ticket} tasks={props.meta.tasks} />} />;
  return <Sandbox {...props} />;
}

function Sandbox(props: Props) {
  const { userId, meta, files, tests, runtime, attempts } = props;
  // Set once: Sandpack starts over whenever its files change identity, which would throw away
  // edits when the page refreshes after a submit.
  const [opening] = useState(() => {
    const code = openingCode(userId, meta, files, attempts);
    return { code, sandbox: sandboxFiles(code, tests, runtime) };
  });
  return (
    <SandpackProvider
      template="react"
      theme={SANDBOX_THEME}
      files={opening.sandbox}
      customSetup={SANDBOX_SETUP}
      style={{ height: "100%" }}
    >
      <SandpackLayout className={SANDBOX_ANCHOR}>
        <Workspace {...props} openingFiles={opening.code} />
      </SandpackLayout>
    </SandpackProvider>
  );
}

type Comparison = { with: string; files: Record<string, string> };

function Workspace({
  userId,
  header,
  meta,
  runtime,
  files,
  tests,
  ticket,
  why,
  attempts,
  progress,
  next,
  labHref,
  labComplete,
  openingFiles,
}: Props & { openingFiles: Record<string, string> }) {
  const { sandpack, listen } = useSandpack();
  const ids = useId();
  const editable = meta.editableFiles;
  // Editable files first, then the rest of the app.
  const paths = [...editable, ...Object.keys(files).filter((p) => !editable.includes(p))];
  const codeOf = (path: string) => sandpack.files[path]?.code ?? "";

  const [view, setView] = useState(() => parseWorkspaceView(readStored(VIEW_KEY)));
  const [settings, setSettings] = useState(() => parseSettings(readStored(SETTINGS_KEY)));
  const [leftTab, setLeftTab] = useState<LeftTab>("ticket");
  const [outputTab, setOutputTab] = useState<OutputTab>("checks");
  const [path, setPath] = useState(meta.activeFile ?? editable[0]);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [cursor, setCursor] = useState<Cursor>({ line: 1, column: 1 });
  const [vimMode, setVimMode] = useState("normal");
  /** Files to put back to the starter code, once they confirm. */
  const [resetting, setResetting] = useState<string[]>([]);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [previewClient, setPreviewClient] = useState("");
  const saved = useSaveDrafts(draftKey(userId, meta.labSlug, meta.slug), Object.fromEntries(editable.map((p) => [p, codeOf(p)])));

  const editor = useRef<EditorHandle>(null);
  const page = useRef<HTMLDivElement>(null);
  useFramesOutWhenHidden(page);
  const columns = useRef<HTMLDivElement>(null);
  const codePanel = useRef<HTMLElement>(null);
  /** The code as of the last keystroke; what's on screen can be a moment behind. */
  const latest = useRef(openingFiles);

  // The practice checks.
  const runner = useRef<RunnerHandle>(null);
  const [runnerKey, setRunnerKey] = useState(0);
  /** Set while the sandbox is away, to be replaced: their code froze it, or it never loaded. */
  const [replacing, setReplacing] = useState<"frozen" | "failed" | null>(null);
  const [result, setResult] = useState<CheckRun | null>(null);
  const [running, setRunning] = useState(false);
  /** The sandbox downloads first ("loading"), then runs their code, and then the checks can run ("ready"). */
  const [sandbox, setSandbox] = useState<"loading" | "started" | "ready">("loading");
  const [slow, setSlow] = useState(false);
  const [runs, setRuns] = useState(0);
  const [edited, setEdited] = useState(false);
  const askedFor = useRef(false);
  const visible = visibleTaskIds(tests);
  const tasks = meta.tasks.map((t) => ({ ...t, check: taskCheck(t.id, result, visible) }));
  const checkable = tasks.filter((t) => t.check.state !== "submit");
  const passing = checkable.filter((t) => t.check.state === "pass").length;

  // With "Check as I type" on, a run starts by itself as soon as the sandbox is ready.
  const busy = running || (settings.checkAsYouType && sandbox !== "ready");
  const failed = sandpack.status === "timeout";
  const loading = sandbox === "loading";
  const timed = busy || loading;
  useEffect(() => {
    if (!timed) return;
    const id = window.setTimeout(() => setSlow(true), loading ? SLOW_LOAD_MS : SLOW_RUN_MS);
    return () => {
      window.clearTimeout(id);
      setSlow(false);
    };
  }, [timed, loading, runnerKey]);

  // The preview runs their code too, and either one can freeze both.
  const onStarted = useEffectEvent(() => setSandbox((s) => (s === "loading" ? "started" : s)));
  useEffect(() => listen((m) => m.type === "status" && m.status === "evaluating" && onStarted()), []); // eslint-disable-line react-hooks/exhaustive-deps

  // The sandbox stops ordinary endless loops, but not everything (a runaway regular expression).
  // The preview and the checks share a browser process, so that freezes both, and a new frame would
  // join the same stuck process. Taking both away for long enough ends it.
  useEffect(() => {
    if (!replacing) return;
    const id = window.setTimeout(() => {
      setRunnerKey((k) => k + 1);
      setReplacing(null);
    }, REPLACE_MS);
    return () => window.clearTimeout(id);
  }, [replacing]);

  // Sandpack gives up on a sandbox that stops answering, and then leaves new frames empty.
  const startReplacement = useEffectEvent(() => {
    if (sandpack.status !== "running") void sandpack.runSandpack();
  });
  useEffect(() => {
    if (runnerKey > 0) startReplacement();
  }, [runnerKey]);

  function changeView(change: Partial<typeof view>, save = true) {
    const changed = { ...view, ...change };
    setView(changed);
    if (save) store(VIEW_KEY, JSON.stringify(changed));
  }
  const resize = (key: PanelKey) => (size: number, done: boolean) => changeView({ sizes: { ...view.sizes, [key]: size } }, done);

  function changeSettings(changed: EditorSettings) {
    setSettings(changed);
    store(SETTINGS_KEY, JSON.stringify(changed));
  }

  function onCodeChange(file: string, code: string) {
    latest.current = { ...latest.current, [file]: code };
    sandpack.updateFile(file, code);
    setEdited(true);
    setFormatError(null);
  }

  async function format(file: string): Promise<string | null> {
    const before = latest.current[file];
    try {
      const after = await formatCode(file, before);
      // They kept typing while Prettier loaded: leave their code alone.
      if (latest.current[file] === before) editor.current?.replace(file, after);
      return null;
    } catch (e) {
      const line = (e as { loc?: { start?: { line?: number } } }).loc?.start?.line;
      return `Can't format ${file.slice(1)}: ${line ? `check line ${line}` : "it has a syntax error"}.`;
    }
  }

  async function run() {
    if (replacing) return;
    askedFor.current = true;
    setOutputTab("checks");
    setRunning(true);
    if (view.layout === "preview") changeView({ layout: "split" });
    // Only files they've changed, so Run never edits a file they haven't touched.
    // Code that doesn't parse stays as it is; the checks say what's wrong with it.
    if (settings.formatOnRun) await Promise.all(editable.filter((p) => latest.current[p] !== files[p]).map(format));
    setEdited(false);
    if (slow || failed) setReplacing(slow && !loading ? "frozen" : "failed");
    else runner.current?.run(Object.fromEntries(editable.map((p) => [p, latest.current[p]])));
  }

  function onFinish(finished: CheckRun) {
    setResult(finished);
    setRunning(false);
    if (askedFor.current) setRuns((n) => n + 1);
    askedFor.current = false;
  }

  function reset() {
    for (const p of resetting) editor.current?.replace(p, files[p]);
    setResetting([]);
  }

  function compare(attempt: GradedAttempt, number: number) {
    setComparison({ with: `submit ${number}`, files: attempt.files });
    if (!(path in attempt.files)) setPath(Object.keys(attempt.files)[0] ?? path);
    if (view.layout !== "split") changeView({ layout: "split" });
  }

  function openCode(code: Record<string, string>, active: string) {
    for (const [p, src] of Object.entries(code)) if (editable.includes(p)) editor.current?.replace(p, src);
    setComparison(null);
    setPath(active);
  }

  const onShortcut = useEffectEvent((e: KeyboardEvent) => {
    // Leave dialogs alone.
    if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.repeat) {
      e.preventDefault();
      e.stopPropagation();
      void run();
    } else if (e.code === "KeyF" && e.shiftKey && e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      e.stopPropagation();
      if (editable.includes(path)) void format(path).then(setFormatError);
    }
  });
  useEffect(() => {
    // Before CodeMirror sees the key: it uses Cmd+Enter to add a line.
    const listener = (e: KeyboardEvent) => onShortcut(e);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);

  const resultHref = `/learn/${meta.labSlug}/${meta.slug}/result`;
  const service = runtime === "node";
  const canEdit = editable.includes(path);
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl ";
  const { layout, sizes } = view;
  const compared = comparison && canEdit ? (comparison.files[path] ?? null) : null;
  function runNote(): string {
    if (replacing) return replacing === "frozen" ? "Your code froze the sandbox. Opening a fresh one…" : "Opening a fresh sandbox…";
    if (failed) return "The sandbox didn’t load. Press Run to try again.";
    if (loading && slow) return "The sandbox is slow to open. Wait, or press Run to open a fresh one.";
    if (busy && slow) return "Still going. If your code is stuck, fix it and press Run.";
    if (busy) return loading ? "Opening the sandbox…" : "Checking your code…";
    if (edited && !settings.checkAsYouType) return "Edited since the last check. Press Run.";
    return runs > 0 ? `Run ${runs} finished. Runs are free.` : "Runs are free and unlimited";
  }

  return (
    <div ref={page} className="flex min-h-dvh flex-col bg-app-ground text-app-text min-[900px]:h-dvh">
      <ChapterHeader info={header}>
        <div role="group" aria-label="Layout" className="flex rounded-[10px] border border-app-line p-[3px]">
          {LAYOUTS.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={layout === id} onClick={() => changeView({ layout: id })} className={toggle(layout === id)}>
              <Icon className="size-3.5" /> {id === "preview" && service ? "Service" : label}
            </button>
          ))}
        </div>
        <SettingsMenu settings={settings} onChange={changeSettings} mod={mod} />
        <button type="button" onClick={run} className={`${quietButton} bg-app-raised px-[18px] hover:bg-app-line`}>
          <PlayIcon className="size-4" /> Run <kbd className="font-mono text-[11px] text-app-muted max-[900px]:hidden">{mod}↵</kbd>
        </button>
        <SubmitControl
          labSlug={meta.labSlug}
          chapterSlug={meta.slug}
          editableFiles={editable}
          progress={progress}
          resultHref={resultHref}
          onSubmitted={() => {
            setLeftTab("submits");
            if (view.layout !== "split") changeView({ layout: "split" });
          }}
        />
      </ChapterHeader>

      {/* Every panel stays in the page whichever layout is on: removing the preview would restart it. */}
      <main
        ref={columns}
        className="grid min-h-0 flex-1 grid-cols-1 min-[900px]:grid-cols-(--columns) min-[900px]:grid-rows-[minmax(0,1fr)]"
        style={{
          ["--columns" as string]:
            layout === "split"
              ? `min(${sizes.ticket}px, 38%) 1px minmax(0, 1fr) 1px calc((100% - min(${sizes.ticket}px, 38%)) * ${sizes.preview})`
              : "minmax(0, 1fr)",
          ["--output" as string]: `min(${sizes.output}px, 70%)`,
        }}
      >
        <aside id={`${ids}-ticket`} aria-label="Ticket" className={`flex min-h-0 min-w-0 flex-col max-[900px]:border-b max-[900px]:border-app-line ${layout === "split" ? "" : "hidden"}`}>
          <TicketPanel
            tab={leftTab}
            onTab={setLeftTab}
            ticket={<TicketBody {...ticket} tasks={meta.tasks} checks={new Map(tasks.map((t) => [t.id, t.check]))} />}
            why={why}
            attempts={attempts}
            progress={progress}
            next={next}
            labHref={labHref}
            labComplete={labComplete}
            resultHref={resultHref}
            onCompare={compare}
            onOpenCode={openCode}
          />
        </aside>
        <PanelHandle
          panel="ticket"
          label="Resize the ticket"
          controls={`${ids}-ticket`}
          size={sizes.ticket}
          measure={(x) => x - (columns.current?.getBoundingClientRect().left ?? 0)}
          onResize={resize("ticket")}
          className={layout === "split" ? "" : "hidden"}
        />

        <section ref={codePanel} aria-label="Code" className={`flex min-h-0 min-w-0 flex-col bg-app-code ${layout === "preview" ? "hidden" : ""}`}>
          <div className="flex flex-wrap items-center gap-1 border-b border-app-line px-2.5 py-2">
            {paths.map((p) => {
              const locked = !editable.includes(p);
              return (
                <button key={p} type="button" aria-pressed={p === path} onClick={() => setPath(p)} title={locked ? "Read-only" : undefined} className={`${toggle(p === path)} font-mono`}>
                  {p.slice(1)}
                  {locked ? <LockIcon className="size-3" aria-label="read-only" /> : null}
                  {!locked && codeOf(p) !== files[p] ? <span role="img" aria-label="edited" className="size-[7px] rounded-full bg-app-yellow" /> : null}
                </button>
              );
            })}
            <div className="ml-auto flex flex-wrap gap-0.5">
              <button
                type="button"
                aria-pressed={comparison !== null}
                onClick={() => setComparison(comparison ? null : { with: "the starter code", files })}
                className={toggle(comparison !== null)}
              >
                <DiffIcon className="size-3.5" /> My changes
              </button>
              <button type="button" disabled={!canEdit} onClick={() => void format(path).then(setFormatError)} title="Shift Alt F" className={toolButton}>
                <AlignLeftIcon className="size-3.5" /> Format
              </button>
              <Menu.Root>
                <Menu.Trigger className={toolButton}>
                  <RotateCcwIcon className="size-3.5" /> Reset
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner side="bottom" align="end" sideOffset={6} collisionPadding={14} className="z-50">
                    <Menu.Popup className={`${popup} min-w-52 p-1.5`}>
                      <Menu.Item disabled={!canEdit || codeOf(path) === files[path]} onClick={() => setResetting([path])} className={menuItem}>
                        Reset {path.slice(1)}
                      </Menu.Item>
                      {editable.length > 1 ? (
                        <Menu.Item disabled={editable.every((p) => codeOf(p) === files[p])} onClick={() => setResetting(editable)} className={menuItem}>
                          Reset every file
                        </Menu.Item>
                      ) : null}
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
              <ConfirmDialog
                open={resetting.length > 0}
                title={resetting.length > 1 ? "Reset every file?" : "Reset this file?"}
                description="Your changes go, and the starter code comes back. You can still undo it."
                cancel="Keep my code"
                action="Reset"
                onOpenChange={(open) => !open && setResetting([])}
                onConfirm={reset}
              />
            </div>
          </div>
          {comparison ? (
            <div className="flex items-center gap-3 border-b border-app-line bg-app-card px-4 py-1.5 text-xs text-app-soft">
              <p className="flex-1">
                {!canEdit ? (
                  "This file is read-only, so it has no changes."
                ) : compared === codeOf(path) ? (
                  `${path.slice(1)} is the same as ${comparison.with}.`
                ) : (
                  <>
                    Compared with {comparison.with}: <span className="text-app-coral">− before</span>, <span className="text-app-green">+ your code</span>. You can
                    keep editing.
                  </>
                )}
              </p>
              <button type="button" onClick={() => setComparison(null)} className={toolButton}>
                Close
              </button>
            </div>
          ) : null}
          {formatError ? (
            <p role="alert" className="border-b border-app-line bg-app-coral-box px-4 py-2 text-xs text-[#ffb0b0]">
              {formatError}
            </p>
          ) : null}
          <div className="min-h-0 flex-1 max-[900px]:h-[60dvh] max-[900px]:flex-none">
            <CodeEditor
              ref={editor}
              initialFiles={openingFiles}
              editable={editable}
              path={path}
              wrap={settings.wrap}
              vim={settings.vim}
              fontSize={settings.fontSize}
              compareWith={compared}
              onChange={onCodeChange}
              onCursor={setCursor}
              onVimMode={setVimMode}
            />
          </div>
          <PanelHandle
            panel="output"
            label="Resize the checks and console"
            controls={`${ids}-output`}
            size={sizes.output}
            measure={(_, y) => (codePanel.current?.getBoundingClientRect().bottom ?? 0) - 32 - y}
            onResize={resize("output")}
          />
          <div id={`${ids}-output`} className="flex min-h-0 shrink-0 flex-col bg-app-ground max-[900px]:border-t max-[900px]:border-app-line min-[900px]:h-(--output)">
            <OutputPanel
              tab={outputTab}
              onTab={setOutputTab}
              tasks={tasks}
              running={busy}
              note={runNote()}
              announcement={runs > 0 && !busy ? `Run ${runs} finished: ${passing} of ${checkable.length} checks pass.` : ""}
              previewClient={previewClient}
            />
          </div>
          <footer className="flex min-h-8 flex-wrap items-center gap-x-[18px] gap-y-1 border-t border-app-line px-3.5 py-1.5 font-mono text-[11.5px] text-app-muted">
            <span>
              Ln {cursor.line}, Col {cursor.column}
            </span>
            <span>{path.endsWith(".css") ? "CSS" : "JavaScript"}</span>
            <span>{settings.vim ? `Vim: ${vimMode.toUpperCase()}` : "Standard keys"}</span>
            <span className="ml-auto">{saved ? "Saved on this device" : "Not saved: this browser blocks storage"}</span>
          </footer>
        </section>

        <PanelHandle
          panel="preview"
          label={service ? "Resize the service" : "Resize the preview"}
          controls={`${ids}-preview`}
          size={sizes.preview}
          measure={(x) => {
            const box = columns.current?.getBoundingClientRect();
            if (!box) return sizes.preview;
            const room = box.width - Math.min(sizes.ticket, box.width * 0.38);
            return (box.right - x) / room;
          }}
          onResize={resize("preview")}
          className={layout === "split" ? "" : "hidden"}
        />
        <section
          id={`${ids}-preview`}
          aria-label={service ? "Service" : "Preview"}
          className={`flex min-h-0 min-w-0 flex-col max-[900px]:h-[75dvh] max-[900px]:border-t max-[900px]:border-app-line ${layout === "focus" ? "hidden" : ""}`}
        >
          <PreviewPanel
            service={service}
            name={meta.slug}
            openHref={`/learn/${meta.labSlug}/${meta.slug}/preview`}
            clientId={previewClient}
            onClient={setPreviewClient}
            off={replacing !== null}
          />
        </section>
      </main>
      {replacing ? null : (
        <CheckRunner
          key={runnerKey}
          ref={runner}
          auto={settings.checkAsYouType}
          runOnOpen={runnerKey > 0}
          onLoading={(willRun) => {
            setSandbox("loading");
            setRunning(willRun);
          }}
          onReady={() => setSandbox("ready")}
          onStart={() => setRunning(true)}
          onFinish={onFinish}
        />
      )}
    </div>
  );
}

const LAYOUTS: { id: Layout; label: string; Icon: typeof CodeIcon }[] = [
  { id: "split", label: "Split", Icon: ColumnsIcon },
  { id: "focus", label: "Focus", Icon: CodeIcon },
  { id: "preview", label: "Preview", Icon: AppWindowIcon },
];

const menuItem = `flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-[13px] font-semibold data-disabled:pointer-events-none data-disabled:text-app-faint data-highlighted:bg-app-line ${focusRing}`;

/**
 * Leaving this page only hides it: Next.js keeps it for when the learner comes back. Sandpack then
 * blanks its frames, and the browser counts each one as a visit, so Back would seem to do nothing.
 * Layout effects are cleaned up before Sandpack's, so the frames are already out of the page by then.
 */
function useFramesOutWhenHidden(page: RefObject<HTMLElement | null>) {
  /** Frames taken out, and what marks each one's place. */
  const away = useRef<{ frame: HTMLIFrameElement; marker: Comment }[]>([]);
  useLayoutEffect(() => {
    const root = page.current;
    for (const { frame, marker } of away.current) marker.replaceWith(frame);
    away.current = [];
    return () => {
      away.current = [...(root?.querySelectorAll("iframe") ?? [])].map((frame) => {
        const marker = document.createComment("frame");
        frame.replaceWith(marker);
        return { frame, marker };
      });
    };
  }, [page]);
}

/** Saves the learner's edits to this browser as they type. False if it refuses to store them. */
function useSaveDrafts(key: string, code: Record<string, string>): boolean {
  const [ok, setOk] = useState(true);
  const snapshot = JSON.stringify(code);
  useEffect(() => {
    const id = window.setTimeout(() => setOk(store(key, snapshot)), 400);
    return () => window.clearTimeout(id);
  }, [key, snapshot]);
  return ok;
}
