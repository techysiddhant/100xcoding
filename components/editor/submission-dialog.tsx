"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { CopyIcon, PencilLineIcon, XIcon } from "lucide-react";
import { ConfirmDialog } from "./confirm-dialog";
import { when } from "./local-time";
import type { GradedAttempt } from "./submissions-list";
import { focusRing, popup, toggle, toolButton } from "./ui";

/** The code the learner submitted, read-only, with the grade it got. */
export function SubmissionDialog({
  submission,
  number,
  onClose,
  onOpenCode,
}: {
  submission: GradedAttempt;
  number: number;
  onClose: () => void;
  onOpenCode: (files: Record<string, string>, path: string) => void;
}) {
  const paths = Object.keys(submission.files);
  const [active, setActive] = useState(paths[0]);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const code = submission.files[active] ?? "";

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function openInEditor() {
    onOpenCode(submission.files, active);
    onClose();
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Popup
          className={`${popup} fixed top-1/2 left-1/2 flex max-h-[90dvh] w-[calc(100vw-32px)] max-w-3xl -translate-1/2 flex-col overflow-hidden`}
        >
          <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
            <div>
              <Dialog.Title className="text-base font-bold">Submit {number}</Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-app-muted">
                {submission.passed} of {submission.total} tasks passed · {when(submission.submittedAt)}
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className={`grid size-11 place-items-center rounded-lg text-app-muted hover:bg-app-raised hover:text-white ${focusRing}`}>
              <XIcon className="size-4" />
            </Dialog.Close>
          </div>
          <div className="flex flex-wrap items-center gap-1 border-y border-app-line px-2.5 py-2">
            {paths.map((p) => (
              <button key={p} type="button" aria-pressed={p === active} onClick={() => setActive(p)} className={`${toggle(p === active)} font-mono`}>
                {p.slice(1)}
              </button>
            ))}
            <span className="ml-auto flex">
              <button type="button" onClick={copy} className={toolButton}>
                <CopyIcon className="size-3.5" /> {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" onClick={() => setConfirming(true)} className={toolButton}>
                <PencilLineIcon className="size-3.5" /> Open in editor
              </button>
            </span>
          </div>
          <pre tabIndex={0} aria-label={`Submitted code, ${active.slice(1)}`} className="min-h-0 flex-1 overflow-auto bg-app-code py-3 font-mono text-[13px] leading-[1.7] text-[#e6e4ee] outline-none">
            {code.split("\n").map((line, i) => (
              <div key={i} className="flex">
                <span className="w-11 shrink-0 pr-3 text-right text-app-faint select-none">{i + 1}</span>
                <span className="pr-4 whitespace-pre">{line}</span>
              </div>
            ))}
          </pre>
          <ConfirmDialog
            open={confirming}
            title="Open this code in the editor?"
            description="It replaces the code you have there now."
            cancel="Cancel"
            action="Open it"
            onOpenChange={setConfirming}
            onConfirm={openInEditor}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
