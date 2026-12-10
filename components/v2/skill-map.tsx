"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** The skills of the job: what 100xcoding trains, whatever the stack. */
const skills = [
  "Debugging",
  "Reading unfamiliar code",
  "State and data flow",
  "Async and concurrency",
  "Performance",
  "Testing and review",
] as const;

type Stack = {
  id: string;
  label: string;
  status: "open" | "planned";
  dot: string;
  /** How much each skill above is trained, 0 to 3, in the same order. */
  levels: [number, number, number, number, number, number];
};

const stacks: Stack[] = [
  { id: "react", label: "React", status: "open", dot: "bg-sky-400", levels: [3, 3, 3, 2, 2, 2] },
  { id: "js", label: "JavaScript", status: "planned", dot: "bg-amber-400", levels: [3, 2, 2, 3, 1, 2] },
  { id: "node", label: "Node.js", status: "planned", dot: "bg-emerald-400", levels: [3, 2, 1, 3, 2, 2] },
  { id: "ts", label: "TypeScript", status: "planned", dot: "bg-blue-400", levels: [2, 3, 2, 1, 1, 3] },
  { id: "sql", label: "SQL", status: "planned", dot: "bg-rose-400", levels: [2, 2, 3, 2, 3, 1] },
  { id: "sys", label: "System design", status: "planned", dot: "bg-violet-400", levels: [2, 2, 3, 3, 3, 1] },
];

const ALL = "all";

/**
 * The hero visual: the skills of a developer's job, and how each stack trains them.
 * "All stacks" shows the whole platform; picking a stack shows what its track covers.
 */
export function SkillMap() {
  const [selected, setSelected] = useState<string>(ALL);
  const stack = stacks.find((s) => s.id === selected);

  function pick(id: string) {
    setSelected(id);
    track("v2_skill_map", { stack: id });
  }

  const level = (i: number) => (stack ? stack.levels[i] : Math.max(...stacks.map((s) => s.levels[i])));

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.5rem] bg-[radial-gradient(closest-side,oklch(0.6_0.2_290/0.28),transparent)] blur-2xl"
        aria-hidden
      />
      <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-black/50 backdrop-blur sm:p-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-semibold text-white">Skills of the job</p>
          <p className="text-xs text-white/45">{stack ? stack.label : "Every stack"}</p>
        </div>
        <p className="mt-1 text-sm text-white/55">What you practise on 100xcoding, whatever you build with.</p>

        <ul className="mt-6 grid gap-3.5" aria-live="polite">
          {skills.map((skill, i) => {
            const l = level(i);
            return (
              <li key={skill}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/80">{skill}</span>
                  <span className="font-mono text-[11px] text-white/40">{["", "some", "solid", "deep"][l]}</span>
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-1" aria-hidden>
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className={cn(
                        "h-1.5 rounded-full transition-colors duration-500",
                        n <= l ? "bg-linear-to-r from-violet-400 to-sky-400" : "bg-white/8",
                      )}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-xs text-white/45">Pick a stack</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => pick(ALL)}
              aria-pressed={selected === ALL}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs transition-colors",
                selected === ALL ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-white/55 hover:text-white",
              )}
            >
              All stacks
            </button>
            {stacks.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => pick(s.id)}
                aria-pressed={selected === s.id}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                  selected === s.id ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-white/55 hover:text-white",
                )}
              >
                <span className={cn("size-1.5 rounded-full", s.dot, s.status === "planned" && "opacity-50")} />
                {s.label}
              </button>
            ))}
          </div>
          <p className="mt-3 min-h-5 text-xs text-white/50">
            {stack
              ? stack.status === "open"
                ? `${stack.label} is the first Labs track. It opens in the private beta.`
                : `${stack.label} is planned. Tracks open one at a time after the beta.`
              : "One platform, many stacks. Labs opens first, starting with React."}
          </p>
        </div>
      </div>
    </div>
  );
}
