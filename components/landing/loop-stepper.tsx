"use client";

import { useEffect, useState } from "react";
import { CheckIcon, LightbulbIcon, XIcon } from "lucide-react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Practise", body: "Work on a real problem in a real codebase, right in your browser." },
  { title: "Get graded", body: "Hidden tests judge your work, the way a reviewer or CI would." },
  { title: "Understand", body: "Every problem ends with the idea behind it, so you can explain it." },
  { title: "Level up", body: "Each one builds on the last. Your skills grow, not just your streak." },
];

const AUTO_MS = 4500;

/** The practice loop as tabs with a live preview. Auto-advances until someone interacts. */
export function LoopStepper() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % steps.length), AUTO_MS);
    return () => clearInterval(id);
  }, [auto]);

  function choose(i: number) {
    setAuto(false);
    setActive(i);
    track("loop_step_viewed", { step: steps[i].title });
  }

  return (
    <div className="mt-16 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
      <div role="tablist" aria-label="How you get better" className="flex flex-col gap-2">
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.title}
              type="button"
              role="tab"
              id={`loop-tab-${i}`}
              aria-selected={on}
              aria-controls="loop-panel"
              onClick={() => choose(i)}
              className={cn(
                "relative flex gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-colors",
                on ? "border-brand/40 bg-brand/10" : "border-white/10 bg-white/2.5 hover:border-white/20",
              )}
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full border font-mono text-sm",
                  on ? "border-brand/60 text-brand-soft shadow-[0_0_20px_-4px] shadow-brand/60" : "border-white/15 text-white/40",
                )}
              >
                {i + 1}
              </span>
              <span>
                <span className={cn("block font-semibold tracking-tight", on ? "text-white" : "text-white/70")}>{s.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{s.body}</span>
              </span>
              {on && auto ? (
                <span
                  key={active}
                  className="loop-progress absolute bottom-0 left-0 h-0.5 bg-brand"
                  style={{ animationDuration: `${AUTO_MS}ms` }}
                  aria-hidden
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id="loop-panel"
        role="tabpanel"
        aria-labelledby={`loop-tab-${active}`}
        className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#141416] p-6"
      >
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,oklch(0.55_0.22_290/0.18),transparent)]" aria-hidden />
        <div key={active} className="relative w-full max-w-md animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Preview step={active} />
        </div>
      </div>
    </div>
  );
}

function Preview({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="space-y-3 font-mono text-xs">
        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
          <p className="text-brand-soft/80">FEED-203 · assigned to you</p>
          <p className="mt-2 font-sans text-sm text-white/85">The welcome toast shows up twice.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/30 py-2">
          {["useEffect(() => {", "  showToast(\"Welcome back\");", "}, [user]);"].map((l, i) => (
            <p key={i} className={cn("px-4 leading-6 whitespace-pre", i === 1 ? "bg-rose-500/10 text-white/85" : "text-white/55")}>
              {l}
            </p>
          ))}
        </div>
      </div>
    );
  }
  if (step === 1) {
    const rows = [
      ["shows the toast once on sign-in", true],
      ["no toast when the user object refreshes", true],
      ["cleans up on sign-out", true],
      ["works under StrictMode", true],
    ] as const;
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 p-4 font-mono text-xs">
        <p className="text-white/45">Hidden tests · fresh sandbox</p>
        <ul className="mt-3 space-y-1.5">
          {rows.map(([name, pass]) => (
            <li key={name} className="flex items-center gap-2">
              {pass ? <CheckIcon className="size-3.5 text-emerald-400" /> : <XIcon className="size-3.5 text-rose-400" />}
              <span className="text-white/75">{name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-emerald-400">4/4 passed · chapter complete</p>
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-sm">
        <p className="flex items-center gap-2 font-medium text-white">
          <LightbulbIcon className="size-4 text-amber-300" /> The idea behind it
        </p>
        <p className="mt-3 leading-relaxed text-white/70">
          An effect runs whenever its dependencies change, not once per sign-in. Depend on the value that
          means &ldquo;a new sign-in&rdquo; (the user&rsquo;s id), not on an object that is recreated on
          every refresh.
        </p>
        <p className="mt-3 text-xs text-white/40">Explained so you can say it in a review or an interview.</p>
      </div>
    );
  }
  const skills = [
    ["State & batching", 3, 4],
    ["Keys & lists", 2, 3],
    ["Effects & cleanup", 2, 5],
    ["Async races", 0, 3],
  ] as const;
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-sm">
      <p className="font-medium text-white">React lab · your progress</p>
      <ul className="mt-4 space-y-3">
        {skills.map(([name, done, total]) => (
          <li key={name}>
            <div className="flex justify-between text-xs text-white/60">
              <span>{name}</span>
              <span className="font-mono">
                {done}/{total}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(done / total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-white/40">Example progress, for illustration.</p>
    </div>
  );
}
