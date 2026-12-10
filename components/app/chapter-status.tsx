import { CheckCircle2Icon, LockIcon } from "lucide-react";
import type { ChapterProgress } from "@/lib/course";

/** "Locked", "Open", "In progress · 1 left", "Grading…" or "Complete · 3/3", for chapter lists. */
export function ChapterStatus({ progress }: { progress: ChapterProgress | undefined }) {
  if (!progress || progress.status === "locked") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-white/40">
        <LockIcon className="size-3.5" aria-hidden /> Locked
      </span>
    );
  }
  if (progress.running) return <span className="text-xs text-amber-300">Grading…</span>;
  if (progress.status === "complete") {
    const best = progress.best;
    return (
      <span className={`inline-flex items-center gap-1 text-xs ${progress.solved ? "text-emerald-300" : "text-white/70"}`}>
        <CheckCircle2Icon className={`size-3.5 ${progress.solved ? "" : "text-emerald-400/70"}`} aria-hidden />
        Complete{best ? ` · ${best.passed}/${best.total}` : ""}
      </span>
    );
  }
  if (progress.used > 0 && progress.best) {
    return (
      <span className="text-xs text-white/70">
        Best {progress.best.passed}/{progress.best.total}
        {progress.left !== null ? ` · ${progress.left} left` : ""}
      </span>
    );
  }
  return <span className="text-xs font-medium text-brand-soft">Open</span>;
}
