import Link from "next/link";
import { ArrowRightIcon, LockIcon } from "lucide-react";
import { plannedTracks, reactTrack } from "@/components/landing/tracks";

/** The Labs feature on the home page: what it is, and its labs as a compact strip. */
export function LabsTeaser() {
  return (
    <section id="labs" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-brand-soft">Labs · our first feature</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            Fix real bugs. One lab at a time.
          </h2>
        </div>
        <div className="max-w-sm">
          <p className="text-muted-foreground">
            Short courses of real bugs, one bug per chapter, graded by hidden tests. Labs open one at a time,
            starting with React.
          </p>
          <Link href="/labs" className="group mt-4 flex w-fit items-center gap-1.5 text-sm font-semibold text-white">
            How Labs works
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <ol className="reveal mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li className="sm:col-span-2 lg:col-span-1 lg:row-span-3">
          <Link
            href={reactTrack.href}
            className="group flex h-full flex-col rounded-3xl border border-brand/40 bg-brand/10 p-6 shadow-[0_0_60px_-20px] shadow-brand/60 transition-colors hover:border-brand/70"
          >
            <span className="flex items-center justify-between font-mono text-[11px] tracking-widest text-brand-soft uppercase">
              Lab {reactTrack.n} · {reactTrack.chapters} chapters
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2 py-0.5 tracking-normal text-emerald-300 normal-case">
                <span className="size-1.5 rounded-full bg-emerald-400" /> Opening first
              </span>
            </span>
            <h3 className="mt-6 text-3xl font-semibold tracking-[-0.03em]">{reactTrack.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{reactTrack.body}</p>
            <span className="mt-auto flex items-center gap-1.5 pt-8 text-sm font-semibold text-white">
              See the chapters
              <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
        {plannedTracks.map((t) => (
          <li
            key={t.n}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/2.5 p-4"
          >
            <span
              className="grid size-12 shrink-0 place-items-center rounded-xl font-display text-lg text-white/80"
              style={{ background: `linear-gradient(150deg, ${t.from}, ${t.to})` }}
              aria-hidden
            >
              {t.cover}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] tracking-widest text-white/35 uppercase">Lab {t.n}</p>
              <p className="truncate font-medium text-white/80">{t.title}</p>
            </div>
            <LockIcon className="size-4 shrink-0 text-white/25" aria-label="Planned" />
          </li>
        ))}
        <li>
          <a
            href="/sign-up"
            className="flex h-full items-center gap-4 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/55 transition-colors hover:border-white/30 hover:text-white/80"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/10 text-lg" aria-hidden>
              +
            </span>
            Want a different lab? Tell us when you join.
          </a>
        </li>
      </ol>
    </section>
  );
}
