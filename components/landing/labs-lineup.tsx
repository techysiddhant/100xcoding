import Link from "next/link";
import { ArrowRightIcon, LockIcon } from "lucide-react";
import { LabCover } from "@/components/landing/lab-cover";
import { SpotlightCard } from "@/components/landing/motion";
import { plannedTracks, reactTrack, type PlannedTrack } from "@/components/landing/tracks";

function PlannedCard({ lab }: { lab: PlannedTrack }) {
  return (
    <SpotlightCard className="reveal flex flex-col">
      <div
        className="relative h-32 overflow-hidden border-b border-white/10"
        style={{ background: `linear-gradient(150deg, ${lab.from}, ${lab.to})` }}
      >
        <span
          className="absolute -right-2 -bottom-6 font-display text-[110px] leading-none text-white/25 uppercase transition-transform duration-500 group-hover:-translate-y-1"
          aria-hidden
        >
          {lab.cover}
        </span>
        <div className="grain absolute inset-0 opacity-50" aria-hidden />
        <span className="absolute top-3 left-4 font-mono text-[11px] tracking-widest text-white/75 uppercase">
          Lab {lab.n}
        </span>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-black/35 px-2 py-0.5 text-[11px] text-white/80 backdrop-blur">
          <LockIcon className="size-3" /> Planned
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold tracking-tight">{lab.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{lab.body}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {lab.topics.map((t) => (
            <span key={t} className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/55">
              {t}
            </span>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}

export function LabsLineup() {
  return (
    <section id="lineup" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-brand-soft">Labs · our first feature</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            Fix real bugs. One lab at a time.
          </h2>
        </div>
        <p className="max-w-sm text-muted-foreground">
          Labs is the first part of 100xcoding: short courses of real bugs from one area of engineering,
          one bug per chapter, graded by hidden tests. Labs open one at a time, starting with React.
        </p>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* the first lab */}
        <SpotlightCard className="reveal md:col-span-2 lg:row-span-2">
          <div className="grid h-full gap-8 p-7 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center lg:grid-cols-1 lg:items-start xl:grid-cols-[minmax(0,1fr)_240px]">
            <div className="flex h-full flex-col">
              <span className="flex w-fit items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs text-brand-soft">
                <span className="size-1.5 rounded-full bg-brand" /> Lab 01 · Opening first
              </span>
              <h3 className="mt-5 text-3xl font-semibold tracking-[-0.03em]">React</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {reactTrack.fullTitle}. {reactTrack.chapters} chapters of React bugs from production, from stale state and{" "}
                <code className="rounded bg-white/10 px-1 font-mono text-[0.85em]">key={"{index}"}</code> to
                racing requests. You&rsquo;ll come out able to explain each fix, in a
                code review or an interview.
              </p>
              <ul className="mt-6 grid grid-cols-2 gap-2 text-sm text-white/75">
                {reactTrack.topics.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="size-1 rounded-full bg-brand-soft" /> {t}
                  </li>
                ))}
              </ul>
              <Link
                href={reactTrack.href}
                className="group mt-8 flex w-fit items-center gap-1.5 text-sm font-semibold text-white"
              >
                Explore the React lab
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mx-auto w-full max-w-60 lg:hidden xl:block">
              <LabCover />
            </div>
          </div>
        </SpotlightCard>

        {plannedTracks.map((lab) => (
          <PlannedCard key={lab.n} lab={lab} />
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        The labs after React may change. Tell us what you want next when you join.
      </p>
    </section>
  );
}
