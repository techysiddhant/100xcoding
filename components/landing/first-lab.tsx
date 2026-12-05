import { LockIcon } from "lucide-react";

const cases = [
  { id: "CART-142", title: "The “Add 2” button only adds one item", tag: "state" },
  { id: "CART-157", title: "Typing in one row edits another row", tag: "keys" },
  { id: "FEED-203", title: "The welcome toast shows up twice", tag: "effects" },
  { id: "SRCH-118", title: "Search shows results for an older query", tag: "async" },
  { id: "TIME-090", title: "The countdown freezes at the first value", tag: "closures" },
  { id: "PERF-311", title: "Typing lags on the product list", tag: "performance" },
];

export function FirstLab() {
  return (
    <section id="react" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="reveal">
          <p className="text-sm font-medium text-brand-soft">Lab 01 · The starter lab</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Starting with React</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            In <span className="text-foreground">React Interview Labs</span>, you&rsquo;ve just joined
            Kirana Cart as a frontend engineer. Meera, the tech lead, keeps assigning you tickets. Each one is a React trap
            interviewers love to ask about, and you&rsquo;ll learn the idea well enough to explain it.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            {["React 19", "Testing Library", "Runs in your browser", "New cases weekly"].map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/3 px-3 py-1 text-white/70">
                {t}
              </span>
            ))}
          </div>
        </div>

        <ol className="reveal space-y-2.5">
          {cases.map((c, i) => {
            const open = i < 2;
            return (
              <li
                key={c.id}
                className={
                  open
                    ? "flex items-center gap-4 rounded-xl border border-white/10 bg-white/3 px-5 py-4 transition-colors hover:border-brand/40"
                    : "flex items-center gap-4 rounded-xl border border-white/5 bg-white/1.5 px-5 py-4"
                }
              >
                <span className="font-mono text-xs text-white/35">{String(i + 1).padStart(2, "0")}</span>
                <div className={open ? "min-w-0 flex-1" : "min-w-0 flex-1 blur-[3px] select-none"}>
                  <p className="font-mono text-[11px] text-brand-soft/80">{c.id}</p>
                  <p className="mt-0.5 truncate text-sm text-white/90">{c.title}</p>
                </div>
                {open ? (
                  <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-mono text-[11px] text-brand-soft">
                    {c.tag}
                  </span>
                ) : (
                  <LockIcon className="size-4 text-white/30" />
                )}
              </li>
            );
          })}
          <li className="px-5 pt-2 text-xs text-muted-foreground">More cases unlock during the beta.</li>
        </ol>
      </div>
    </section>
  );
}
