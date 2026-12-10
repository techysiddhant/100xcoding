import { CheckIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const columns = [
  {
    name: "Tutorials",
    verb: "You watch.",
    points: ["Someone else writes the code", "Everything works first time", "You forget it next week"],
    ours: false,
  },
  {
    name: "Puzzle sites",
    verb: "You solve trivia.",
    points: ["Algorithms you rarely ship", "No codebase, no context", "Good for one kind of interview"],
    ours: false,
  },
  {
    name: "100xcoding",
    verb: "You do the real work.",
    points: ["Real bugs in a real codebase", "Graded by tests you can't see", "Learn the idea behind every fix"],
    ours: true,
  },
];

/** Why 100xcoding exists: the gap between learning to code and being good at the job. */
export function Problem() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-28">
      <div className="reveal max-w-2xl">
        <p className="text-sm font-medium text-brand-soft">Why 100xcoding</p>
        <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
          Tutorials teach syntax. The job needs judgment.
        </h2>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          Most of a developer&rsquo;s day is reading code they didn&rsquo;t write, finding why it broke, and
          shipping a fix that holds up in review. That&rsquo;s the part nobody practises, so that&rsquo;s
          what we built for.
        </p>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {columns.map((c) => (
          <div
            key={c.name}
            className={cn(
              "reveal rounded-3xl border p-7",
              c.ours
                ? "border-brand/40 bg-brand/10 shadow-[0_0_60px_-20px] shadow-brand/60"
                : "border-white/10 bg-white/2.5",
            )}
          >
            <p className={cn("font-mono text-xs tracking-widest uppercase", c.ours ? "text-brand-soft" : "text-white/45")}>
              {c.name}
            </p>
            <p className={cn("mt-3 text-2xl font-semibold tracking-tight", c.ours ? "text-white" : "text-white/70")}>
              {c.verb}
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {c.points.map((p) => (
                <li key={p} className={cn("flex items-start gap-2.5", c.ours ? "text-white/85" : "text-white/50")}>
                  {c.ours ? (
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-brand-soft" />
                  ) : (
                    <MinusIcon className="mt-0.5 size-4 shrink-0 text-white/30" />
                  )}
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
