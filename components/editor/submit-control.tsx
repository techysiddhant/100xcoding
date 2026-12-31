"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSandpack } from "@codesandbox/sandpack-react";
import { Loader2Icon, SendIcon, XIcon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";
import type { GradeResponse } from "@/lib/grade";
import { ConfirmDialog } from "./confirm-dialog";
import { focusRing, mainButton, popup } from "./ui";

type Props = {
  labSlug: string;
  chapterSlug: string;
  editableFiles: string[];
  progress: ChapterProgress;
  resultHref: string;
  /** Called once a submit is graded, so the page can show its submits. */
  onSubmitted: () => void;
};

/** Submit: confirm, run the hidden tests on the server, then open the result page. */
export function SubmitControl({ labSlug, chapterSlug, editableFiles, progress, resultHref, onSubmitted }: Props) {
  const router = useRouter();
  const { sandpack } = useSandpack();
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [opening, startOpening] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Next.js keeps this page alive, hidden, while the result shows. These effects run again when
  // the learner comes back to it, and by then its grades and submits left are out of date.
  const onScreen = useRef(false);
  const outOfDate = useRef(false);
  useEffect(() => {
    onScreen.current = true;
    if (outOfDate.current) {
      outOfDate.current = false;
      router.refresh();
    }
    return () => {
      onScreen.current = false;
    };
  }, [router]);

  if (progress.running || running || opening) {
    return (
      <span role="status" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-app-violet/20 px-5 text-sm font-bold text-app-violet-soft">
        <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" /> Grading…
      </span>
    );
  }
  if (progress.left === 0) {
    return (
      <span
        className="inline-flex min-h-11 items-center rounded-[10px] border border-app-line px-4 text-sm text-app-muted"
        title="You've used every submit for this chapter."
      >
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
          onSubmitted();
          outOfDate.current = true;
          // They may have gone to another page while it was graded: leave them there.
          if (onScreen.current) startOpening(() => router.push(resultHref));
          return;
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
    <div className="relative">
      <button type="button" onClick={() => setConfirming(true)} className={mainButton}>
        <SendIcon className="size-4" /> Submit
        {progress.left !== null ? <span className="font-semibold">· {progress.left} left</span> : null}
      </button>
      {error ? (
        <div role="alert" className={`${popup} absolute top-full right-0 mt-2 flex w-72 items-start gap-2 p-3.5 text-[13px] leading-normal max-[900px]:right-auto max-[900px]:left-0`}>
          <p className="flex-1">{error}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setError(null)} className={`rounded p-1 text-app-muted hover:text-white ${focusRing}`}>
            <XIcon className="size-4" />
          </button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirming}
        title="Submit your fix?"
        description="We’ll run the full hidden test suite against your current code. It takes about 20 seconds."
        cancel="Keep working"
        action="Submit now"
        onOpenChange={setConfirming}
        onConfirm={submit}
      >
        <p className="mt-2 text-sm leading-relaxed text-app-soft">
          {progress.left === null ? (
            "Submits are unlimited right now."
          ) : progress.left === 1 ? (
            <>
              This is your <strong className="text-white">last graded submit</strong> for this chapter. Press Run first if you
              haven&rsquo;t: it&rsquo;s free.
            </>
          ) : (
            <>
              You have <strong className="text-white">{progress.left} graded submits</strong> left for this chapter.
            </>
          )}
        </p>
      </ConfirmDialog>
    </div>
  );
}
