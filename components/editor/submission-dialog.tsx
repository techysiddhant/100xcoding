"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSandpack } from "@codesandbox/sandpack-react";
import { CheckCircle2Icon, CopyIcon, PencilLineIcon, XCircleIcon, XIcon } from "lucide-react";
import type { Attempt } from "@/lib/submissions";

type Done = Extract<Attempt, { status: "done" }>;

/** The code the learner submitted, read-only, with the grade it got. */
export function SubmissionDialog({ submission, number, onClose }: { submission: Done; number: number; onClose: () => void }) {
  const { sandpack } = useSandpack();
  const paths = Object.keys(submission.files);
  const [active, setActive] = useState(paths[0]);
  const [copied, setCopied] = useState(false);
  const code = submission.files[active] ?? "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function openInEditor() {
    if (!window.confirm("Replace the code in the editor with your submitted code?")) return;
    for (const [path, src] of Object.entries(submission.files)) sandpack.updateFile(path, src);
    sandpack.setActiveFile(active);
    onClose();
  }

  const submittedAt = new Date(submission.submittedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const all = submission.passed === submission.total;

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submission-title"
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="submission-title" className="text-base font-semibold text-white">
              Submission #{number}
            </h2>
            <p className="mt-1 text-xs text-white/50">
              <span className={all ? "font-medium text-emerald-300" : "font-medium text-white"}>
                {submission.passed}/{submission.total} tasks passed
              </span>{" "}
              · submitted {submittedAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/5 hover:text-white"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <ul className="grid gap-1.5 border-b border-white/10 px-5 py-3 text-xs sm:grid-cols-2" aria-label="Task results">
          {submission.tasks.map((t) => (
            <li key={t.id} className="flex items-start gap-2">
              {t.passed ? (
                <CheckCircle2Icon className="mt-px size-3.5 shrink-0 text-emerald-400" aria-label="passed" />
              ) : (
                <XCircleIcon className="mt-px size-3.5 shrink-0 text-red-400" aria-label="failed" />
              )}
              <span className={t.passed ? "text-white" : "text-white/70"}>{t.title}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 pt-2">
          <div role="tablist" className="flex gap-1 overflow-x-auto">
            {paths.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={p === active}
                onClick={() => setActive(p)}
                className={`rounded-t-md px-3 py-1.5 font-mono text-xs ${p === active ? "bg-white/10 text-white" : "text-white/50 hover:text-white"}`}
              >
                {p.replace(/^\//, "")}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-1 pb-1.5">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-white/70 hover:bg-white/5 hover:text-white"
            >
              <CopyIcon className="size-3.5" /> {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={openInEditor}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs text-white/70 hover:bg-white/5 hover:text-white"
            >
              <PencilLineIcon className="size-3.5" /> Open in editor
            </button>
          </div>
        </div>

        <pre className="min-h-0 flex-1 overflow-auto bg-black/40 py-3 font-mono text-xs leading-relaxed text-white/85">
          {code.split("\n").map((line, i) => (
            <div key={i} className="flex">
              <span className="w-10 shrink-0 pr-3 text-right text-white/25 select-none">{i + 1}</span>
              <span className="pr-4 whitespace-pre">{line}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>,
    document.body,
  );
}
