import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { MarkBraces } from "@/components/brand/logo";
import type { ChapterProgress } from "@/lib/course";
import { focusRing } from "./ui";

export type HeaderChapter = { slug: string; order: number; title: string; href: string; status?: ChapterProgress["status"] };

export type HeaderInfo = { labTitle: string; labHref: string; ticket: string; title: string; current: string; chapters: HeaderChapter[] };

/** The coding page's own top bar: the ticket, its chapter, and (as children) the controls. */
export function ChapterHeader({ info, children }: { info: HeaderInfo; children?: ReactNode }) {
  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-app-line px-3.5 py-2">
      <div className="flex min-w-0 items-center gap-3.5 max-[900px]:w-full">
        <Link
          href={info.labHref}
          aria-label={`Back to ${info.labTitle}`}
          className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg text-app-muted hover:text-white ${focusRing}`}
          style={{ ["--brand-ink" as string]: "white" }}
        >
          <ChevronLeftIcon className="size-4" />
          <MarkBraces className="size-7 text-zinc-800" accent="var(--color-app-violet)" />
        </Link>
        <div className="min-w-0">
          <p className="font-mono text-xs text-app-yellow">{info.ticket}</p>
          <h1 className="mt-px truncate text-[15px] font-bold text-app-text" title={info.title}>
            {info.title}
          </h1>
        </div>
      </div>
      <nav aria-label="Chapters" className="flex shrink-0 gap-1">
        {info.chapters.map((c) => {
          const here = c.slug === info.current;
          const look = here
            ? "bg-app-violet font-extrabold text-app-violet-ink"
            : c.status === "complete"
              ? "border border-app-green/40 font-bold text-app-green hover:bg-app-raised"
              : `border border-app-line font-bold hover:bg-app-raised ${c.status === "open" ? "text-app-text" : "text-app-faint"}`;
          return (
            <Link
              key={c.slug}
              href={c.href}
              aria-current={here ? "step" : undefined}
              aria-label={`Chapter ${c.order}: ${c.title}${c.status ? `, ${c.status}` : ""}`}
              title={`Chapter ${c.order}: ${c.title}`}
              className={`grid size-[30px] place-items-center rounded-lg text-[13px] max-[900px]:size-11 ${look} ${focusRing}`}
            >
              {c.order}
            </Link>
          );
        })}
      </nav>
      {children ? <div className="ml-auto flex flex-wrap items-center gap-2 max-[900px]:ml-0">{children}</div> : null}
    </header>
  );
}
