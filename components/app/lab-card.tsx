import Link from "next/link";
import { ArrowRightIcon, TrophyIcon } from "lucide-react";
import type { ChapterSummary } from "@/lib/content";
import type { Lab } from "@/lib/content/schema";
import type { LabProgress } from "@/lib/progress";

/** A lab as a course card: what it is, how far along you are, and where to continue. */
export function LabCard({ lab, chapters, progress }: { lab: Lab; chapters: ChapterSummary[]; progress: LabProgress | null }) {
  const completed = progress?.completed ?? 0;
  const next = chapters.find((c) => c.slug === progress?.next) ?? (progress?.complete ? null : chapters[0]);
  const started = completed > 0 || [...(progress?.chapters.values() ?? [])].some((c) => c.used > 0);

  return (
    <article className="flex flex-col rounded-2xl border border-white/10 bg-white/2 p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-medium text-brand-soft">{lab.level}</span>
        <span className="text-white/50">{chapters.length} chapters</span>
        {progress?.complete ? (
          <span className="ml-auto inline-flex items-center gap-1 font-medium text-amber-300">
            <TrophyIcon className="size-3.5" /> Completed
          </span>
        ) : null}
      </div>
      <h2 className="mt-3 text-lg font-semibold text-white">
        <Link href={`/learn/${lab.slug}`} className="hover:underline">
          {lab.title}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-3 text-sm text-white/60">{lab.description}</p>

      <div className="mt-5">
        <div className="flex justify-between text-xs text-white/50">
          <span>
            {completed} of {chapters.length} chapters complete
          </span>
          <span>{Math.round((completed / chapters.length) * 100)}%</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-brand" style={{ width: `${(completed / chapters.length) * 100}%` }} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {next ? (
          <Link
            href={`/learn/${lab.slug}/${next.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand/90"
          >
            {started ? `Continue: chapter ${next.order}` : "Start the lab"} <ArrowRightIcon className="size-4" />
          </Link>
        ) : null}
        <Link
          href={`/learn/${lab.slug}`}
          className="inline-flex items-center rounded-lg px-4 py-2 text-sm text-white/70 ring-1 ring-white/15 hover:bg-white/5 hover:text-white"
        >
          View chapters
        </Link>
      </div>
    </article>
  );
}
