"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useSandpack } from "@codesandbox/sandpack-react";
import { Loader2Icon, SendIcon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";
import type { GradeResponse } from "@/lib/grade";

type Props = {
  labSlug: string;
  chapterSlug: string;
  editableFiles: string[];
  progress: ChapterProgress;
  /** Called once a submit is graded, so the console can show the result. */
  onSubmitted: () => void;
};

/** Submit: confirm, run the hidden tests on the server, then refresh to show the grade. */
export function SubmitControl({ labSlug, chapterSlug, editableFiles, progress, onSubmitted }: Props) {
  const router = useRouter();
  const { sandpack } = useSandpack();
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (progress.running || running) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand/20 px-3 py-1.5 text-xs font-semibold text-brand-soft">
        <Loader2Icon className="size-3.5 animate-spin" /> Grading…
      </span>
    );
  }
  if (progress.left === 0) {
    return (
      <span className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs text-white/50 ring-1 ring-white/10" title="You've used every submit for this chapter.">
        No submits left
      </span>
    );
  }

  async function submit() {
    setConfirming(false);
    setRunning(true);
    setError(null);
    const files = Object.fromEntries(editableFiles.map((p) => [p, sandpack.files[p]?.code ?? ""]));
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lab: labSlug, chapter: chapterSlug, files }),
      });
      if (res.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(`/learn/${labSlug}/${chapterSlug}`)}`);
        return;
      }
      const data = (await res.json().catch(() => null)) as GradeResponse | { status: "pending" } | null;
      if (data?.status === "pending") {
        router.push("/waiting");
        return;
      }
      switch (data?.status) {
        case "done":
        case "no_attempts_left":
          onSubmitted();
          router.refresh();
          return;
        case "busy":
          setError("A submit is already being graded. Wait for it to finish.");
          break;
        case "locked":
          setError("Finish the previous chapter first.");
          break;
        case "invalid":
          setError(`Couldn't submit: ${data.error}.`);
          break;
        default:
          setError("Something went wrong on our side. Your submit wasn't counted, so try again in a minute.");
      }
    } catch {
      setError("Couldn't reach the server. Your submit wasn't counted; check your connection and try again.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand/90"
      >
        <SendIcon className="size-3.5" /> Submit
        {progress.left !== null ? <span className="font-normal text-white/75">· {progress.left} left</span> : null}
      </button>
      {error ? (
        <p role="alert" className="basis-full text-right text-xs text-amber-300">
          {error}
        </p>
      ) : null}
      {confirming ? <ConfirmDialog left={progress.left} onCancel={() => setConfirming(false)} onConfirm={submit} /> : null}
    </>
  );
}

function ConfirmDialog({ left, onCancel, onConfirm }: { left: number | null; onCancel: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  // In a portal: ancestors with transforms or filters would otherwise clip a fixed overlay.
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submit-title"
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="submit-title" className="text-base font-semibold text-white">
          Submit your fix?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/70">
          We&rsquo;ll run the full hidden test suite against your current code. It takes about 20 seconds.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/70">
          {left === null ? (
            "Submits are unlimited right now."
          ) : left === 1 ? (
            <>
              This is your <strong className="text-white">last graded submit</strong> for this chapter. Press Run first if
              you haven&rsquo;t: it&rsquo;s free.
            </>
          ) : (
            <>
              You have <strong className="text-white">{left} graded submits</strong> left for this chapter.
            </>
          )}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 text-sm text-white/70 hover:text-white">
            Keep working
          </button>
          <button
            type="button"
            autoFocus
            onClick={onConfirm}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
          >
            Submit now
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
