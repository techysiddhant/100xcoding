"use client";

import { useEffect, useRef } from "react";
import { useSandpackConsole } from "@codesandbox/sandpack-react";
import type { Failure, TaskCheck } from "@/lib/workspace/checks";
import { formatLogValue } from "@/lib/workspace/console-text";
import { TaskMark } from "./task-list";
import { toggle, toolButton } from "./ui";

export type OutputTab = "checks" | "console";
export type CheckedTask = { id: string; title: string; check: TaskCheck };

/** Under the code: how the practice checks went, and what the code logged. */
export function OutputPanel({
  tab,
  onTab,
  tasks,
  running,
  note,
  announcement,
  previewClient,
}: {
  tab: OutputTab;
  onTab: (tab: OutputTab) => void;
  tasks: CheckedTask[];
  running: boolean;
  note: string;
  /** Read out by screen readers when a run the learner asked for ends. */
  announcement: string;
  /** The preview's id: the console shows its logs, not the hidden checks'. */
  previewClient: string;
}) {
  const { logs, reset } = useSandpackConsole({ clientId: previewClient, resetOnPreviewRestart: true, showSyntaxError: true });
  const checkable = tasks.filter((t) => t.check.state !== "submit");
  const passing = checkable.filter((t) => t.check.state === "pass").length;
  const failing = checkable.some((t) => t.check.state === "fail");
  const lines = logs.filter((l) => l.method !== "clear" && l.data);

  return (
    <>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-app-line px-2.5 py-1.5">
        <button type="button" aria-pressed={tab === "checks"} onClick={() => onTab("checks")} className={toggle(tab === "checks")}>
          Checks
          <span className={failing ? "text-app-coral" : checkable.length > 0 && passing === checkable.length ? "text-app-green" : "text-app-muted"}>
            {passing} of {checkable.length}
          </span>
        </button>
        <button type="button" aria-pressed={tab === "console"} onClick={() => onTab("console")} className={toggle(tab === "console")}>
          Console
          {lines.length > 0 ? <span className="text-app-muted">{lines.length}</span> : null}
        </button>
        {tab === "console" && lines.length > 0 ? (
          <button type="button" onClick={reset} className={toolButton}>
            Clear
          </button>
        ) : null}
        <p className="ml-auto px-1 text-xs text-app-muted">{note}</p>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-4 py-3">
        {tab === "checks" ? (
          <ol aria-label="Practice checks" className={`grid gap-2.5 text-[13.5px] ${running ? "opacity-60" : ""}`}>
            {checkable.map((t) => (
              <li key={t.id} className="flex gap-2.5">
                <TaskMark state={t.check.state} />
                <div className="min-w-0 flex-1">
                  {t.title}
                  {t.check.state === "fail" && t.check.failure ? <FailureBox failure={t.check.failure} /> : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <ConsoleLines lines={lines} />
        )}
      </div>
    </>
  );
}

function FailureBox({ failure }: { failure: Failure }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 rounded-lg bg-app-coral-box px-3 py-2 font-mono text-[12.5px] break-words">
      {"reason" in failure ? (
        <span className="min-w-0 text-[#ffb0b0]">{failure.reason}</span>
      ) : (
        <>
          <span className="min-w-0">
            expected <strong className="text-app-green">{failure.expected}</strong>
          </span>
          <span className="min-w-0">
            got <strong className="text-app-coral">{failure.got}</strong>
          </span>
        </>
      )}
    </p>
  );
}

function ConsoleLines({ lines }: { lines: ReturnType<typeof useSandpackConsole>["logs"] }) {
  const list = useRef<HTMLOListElement>(null);
  const count = lines.length;
  // Follow the newest line by scrolling this panel only (scrollIntoView would move the page on a phone).
  useEffect(() => {
    const box = list.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [count]);

  if (lines.length === 0) {
    return <p className="font-mono text-[12.5px] text-app-muted">Anything you console.log shows up here.</p>;
  }
  return (
    <ol ref={list} aria-label="Console" className="font-mono text-[12.5px] leading-[1.8] text-app-soft">
      {lines.map((l) => (
        <li key={l.id} className={`whitespace-pre-wrap break-words ${l.method === "error" ? "text-app-coral" : l.method === "warn" ? "text-app-yellow" : ""}`}>
          {l.method === "error" || l.method === "warn" ? <span className="sr-only">{l.method}: </span> : null}
          {(Array.isArray(l.data) ? l.data : [l.data]).map(formatLogValue).join(" ")}
        </li>
      ))}
    </ol>
  );
}
