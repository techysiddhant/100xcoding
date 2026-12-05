import { ArrowRightIcon, LockIcon } from "lucide-react";
import { LabCover } from "@/components/landing/lab-cover";
import { SpotlightCard } from "@/components/landing/motion";

type PlannedLab = {
  n: string;
  title: string;
  cover: string; // short word for the cover art
  body: string;
  topics: string[];
  from: string;
  to: string;
};

/** The roadmap. Edit freely: nothing here is promised by date. */
const planned: PlannedLab[] = [
  {
    n: "02",
    title: "JavaScript Traps",
    cover: "JS",
    body: "The language quirks behind real outages: async ordering, this, coercion and closures.",
    topics: ["async", "closures", "equality"],
    from: "oklch(0.62 0.15 85)",
    to: "oklch(0.38 0.1 70)",
  },
  {
    n: "03",
    title: "Node.js & APIs",
    cover: "API",
    body: "Backend tickets: leaking connections, unhandled rejections, slow endpoints, bad retries.",
    topics: ["streams", "errors", "timeouts"],
    from: "oklch(0.58 0.15 150)",
    to: "oklch(0.33 0.09 160)",
  },
  {
    n: "04",
    title: "TypeScript in Practice",
    cover: "TS",
    body: "Types that lie, unsafe casts and generics that fight you, fixed the safe way.",
    topics: ["narrowing", "generics", "any"],
    from: "oklch(0.58 0.15 245)",
    to: "oklch(0.33 0.1 255)",
  },
  {
    n: "05",
    title: "Databases & SQL",
    cover: "SQL",
    body: "Missing indexes, N+1 queries, broken migrations and race conditions on write.",
    topics: ["indexes", "joins", "locks"],
    from: "oklch(0.6 0.16 30)",
    to: "oklch(0.35 0.1 25)",
  },
  {
    n: "06",
    title: "System Design",
    cover: "SYS",
    body: "Hands-on design cases: caching, queues and rate limits you build and then break.",
    topics: ["caching", "queues", "limits"],
    from: "oklch(0.55 0.04 280)",
    to: "oklch(0.3 0.03 280)",
  },
];

function PlannedCard({ lab }: { lab: PlannedLab }) {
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
    <section id="labs" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-brand-soft">The labs</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            One platform. A growing shelf of labs.
          </h2>
        </div>
        <p className="max-w-sm text-muted-foreground">
          Each lab is a story-driven set of cases from one area of real engineering work. We open them
          one at a time, starting with React.
        </p>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* the starter lab */}
        <SpotlightCard className="reveal md:col-span-2 lg:row-span-2">
          <div className="grid h-full gap-8 p-7 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center lg:grid-cols-1 lg:items-start xl:grid-cols-[minmax(0,1fr)_240px]">
            <div className="flex h-full flex-col">
              <span className="flex w-fit items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs text-brand-soft">
                <span className="size-1.5 rounded-full bg-brand" /> Lab 01 · Opening first
              </span>
              <h3 className="mt-5 text-3xl font-semibold tracking-[-0.03em]">React Interview Labs</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                The starter lab. React bugs from production, from stale state and{" "}
                <code className="rounded bg-white/10 px-1 font-mono text-[0.85em]">key={"{index}"}</code> to
                effect races and missing cleanups. Each one is a trap interviewers love to ask about.
              </p>
              <ul className="mt-6 grid grid-cols-2 gap-2 text-sm text-white/75">
                {["State & batching", "Keys & lists", "Effects & cleanup", "Async races", "Closures", "Performance"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="size-1 rounded-full bg-brand-soft" /> {t}
                    </li>
                  ),
                )}
              </ul>
              <a
                href="#react"
                className="group mt-8 flex w-fit items-center gap-1.5 text-sm font-semibold text-white"
              >
                See the first cases
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
            <div className="mx-auto w-full max-w-60 lg:hidden xl:block">
              <LabCover />
            </div>
          </div>
        </SpotlightCard>

        {planned.map((lab) => (
          <PlannedCard key={lab.n} lab={lab} />
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        The lineup after React may change. Tell us what you want next when you join.
      </p>
    </section>
  );
}
