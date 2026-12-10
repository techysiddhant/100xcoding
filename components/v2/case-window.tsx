"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CircleIcon,
  Loader2Icon,
  LockIcon,
  PlayIcon,
  XCircleIcon,
} from "lucide-react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Task = { name: string; pass: boolean; detail?: string };

type Case = {
  id: string;
  title: string;
  open: boolean;
  reporter?: string;
  message?: string;
  log?: string[];
  file?: string;
  code?: string[];
  /** 1-based lines that hold the bug. */
  bug?: number[];
  tasks?: Task[];
  /** The fixed version of the bug lines, by 1-based line number. */
  fix?: Record<number, string>;
  /** The idea behind the bug, shown once the fix passes. */
  why?: string;
};

// From the public sample lab (content-sample/react-real-bugs), so any of its fixes may be
// shown. Never show a fix from a launch lab: those live in the private content repo.
const cases: Case[] = [
  {
    id: "CART-142",
    title: "“Add 2” only adds one item",
    open: true,
    reporter: "Arjun, support · 11:02 am",
    message:
      "Customers tap “Add 2” on a product and only one lands in the cart. Every product, every time.",
    log: ["11:01:40  tap add-two   qty 0 → 1", "11:01:44  tap add-two   qty 1 → 2"],
    file: "AddToCart.jsx",
    code: [
      'import { useState } from "react";',
      "",
      "export function AddToCart({ product }) {",
      "  const [qty, setQty] = useState(0);",
      "",
      "  function addTwo() {",
      "    setQty(qty + 1);",
      "    setQty(qty + 1);",
      "  }",
      "",
      "  return (",
      "    <button onClick={addTwo}>",
      "      Add 2 · {qty} in cart",
      "    </button>",
      "  );",
      "}",
    ],
    bug: [7, 8],
    tasks: [
      { name: "Starts at 0 in the cart", pass: true },
      { name: "One tap adds two items", pass: false, detail: "expected 2, got 1" },
      { name: "Three taps add six", pass: false, detail: "expected 6, got 3" },
    ],
    fix: { 7: "    setQty((q) => q + 1);", 8: "    setQty((q) => q + 1);" },
    why: "Both calls read qty from the same render, so the second one overwrites the first. An updater gets the latest value, so the calls chain.",
  },
  {
    id: "CART-157",
    title: "A note jumps to the wrong item",
    open: true,
    reporter: "Priya, QA · 3:15 pm",
    message: "Write a note on the first item, remove that item, and its note shows up on the next one.",
    log: ["15:14:02  note item#1  “gift wrap”", "15:14:09  remove item#1  → note now on item#2"],
    file: "CartNotes.jsx",
    code: [
      "export function CartNotes({ items, onRemove }) {",
      "  return (",
      "    <ul>",
      "      {items.map((item, index) => (",
      "        <li key={index}>",
      "          {item.name}",
      "          <input defaultValue={item.note} />",
      "          <button onClick={() => onRemove(item.id)}>",
      "            Remove",
      "          </button>",
      "        </li>",
      "      ))}",
      "    </ul>",
      "  );",
      "}",
    ],
    bug: [5],
    tasks: [
      { name: "Renders every item", pass: true },
      { name: "A note stays with its item after a remove", pass: false, detail: "note moved to item 2" },
      { name: "Remove uses the item's id", pass: true },
    ],
    fix: { 5: "        <li key={item.id}>" },
    why: "React tells rows apart by key. With the index as the key, removing the first row hands its input, and its note, to the next one.",
  },
  { id: "PERF-311", title: "Typing lags on the product list", open: false },
  { id: "FEED-203", title: "The welcome toast shows twice", open: false },
  { id: "SRCH-118", title: "Search shows an older query's results", open: false },
  { id: "TIME-090", title: "The countdown freezes", open: false },
];

type Run = "idle" | "running" | "done";

/**
 * The hero proof: a working mock of a Labs case, inside a browser window.
 * Pick a ticket, read it, then run the checks against the buggy code.
 */
export function CaseWindow() {
  const [activeId, setActiveId] = useState(cases[0].id);
  const [run, setRun] = useState<Run>("idle");
  const [shown, setShown] = useState(0);
  const [fixed, setFixed] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = cases.find((c) => c.id === activeId) ?? cases[0];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function choose(c: Case) {
    timers.current.forEach(clearTimeout);
    setActiveId(c.id);
    setRun("idle");
    setShown(0);
    setFixed(false);
    track("v2_case_opened", { case: c.id, open: c.open });
  }

  function runChecks(withFix = fixed) {
    if (!active.tasks) return;
    timers.current.forEach(clearTimeout);
    setRun("running");
    setShown(0);
    track("v2_checks_run", { case: active.id, fixed: withFix });
    active.tasks.forEach((_, i) => {
      timers.current.push(setTimeout(() => setShown(i + 1), 450 * (i + 1)));
    });
    timers.current.push(setTimeout(() => setRun("done"), 450 * active.tasks.length + 100));
  }

  function applyFix() {
    setFixed(true);
    track("v2_fix_shown", { case: active.id });
    runChecks(true);
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    setFixed(false);
    setRun("idle");
    setShown(0);
  }

  const passes = (t: Task) => fixed || t.pass;
  const passed = active.tasks?.filter((t, i) => i < shown && passes(t)).length ?? 0;
  const total = active.tasks?.length ?? 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e10] shadow-2xl shadow-black/50">
      {/* browser chrome */}
      <div className="flex items-center gap-3 border-b border-white/10 bg-white/2 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="ml-2 hidden items-center gap-2 rounded-t-md border-x border-t border-white/10 bg-[#0e0e10] px-3 py-1 text-xs text-white/70 sm:flex">
          {active.id} · React track
        </div>
        <div className="ml-auto min-w-0 flex-1 truncate rounded-md bg-white/5 px-3 py-1 font-mono text-[11px] text-white/45 sm:max-w-md">
          100xcoding.com/labs/react/{active.id.toLowerCase()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1.35fr)]">
        {/* ticket queue */}
        <nav aria-label="Cases" className="border-b border-white/10 lg:border-r lg:border-b-0">
          <p className="hidden px-4 pt-4 pb-2 text-[11px] font-medium tracking-wider text-white/40 uppercase lg:block">
            Your tickets
          </p>
          <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:pt-0">
            {cases.map((c) => (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => choose(c)}
                  aria-current={c.id === activeId || undefined}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors",
                    c.id === activeId ? "bg-white/8 text-white" : "text-white/55 hover:bg-white/4 hover:text-white/80",
                  )}
                >
                  {c.open ? (
                    <CircleIcon className="mt-0.5 size-3 shrink-0 text-amber-400" />
                  ) : (
                    <LockIcon className="mt-0.5 size-3 shrink-0 text-white/30" />
                  )}
                  <span>
                    <span className="block font-mono text-[10px] text-white/40">{c.id}</span>
                    <span className="hidden lg:block">{c.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {active.open ? (
          <>
            {/* ticket */}
            <div className="min-w-0 border-b border-white/10 p-5 lg:border-r lg:border-b-0">
              <p className="text-[11px] font-medium tracking-wider text-white/40 uppercase">The ticket</p>
              <h3 className="mt-2 text-base font-semibold text-white">
                {active.id}: {active.title}
              </h3>
              <p className="mt-2 flex items-center gap-2 text-xs text-white/45">
                <span className="grid size-5 place-items-center rounded-full bg-brand/30 text-[10px] font-semibold text-brand-soft" aria-hidden>
                  M
                </span>
                Assigned to you by Meera
              </p>
              <div className="mt-4 rounded-lg border border-white/10 bg-white/2 p-3 text-sm leading-relaxed text-white/75">
                <p className="text-xs text-white/45">{active.reporter}</p>
                <p className="mt-1">&ldquo;{active.message}&rdquo;</p>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-black/40 p-3 font-mono text-[11px] leading-5 text-white/55">
                {active.log?.join("\n")}
              </pre>

              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium tracking-wider text-white/40 uppercase">Your tasks</p>
                  <p className="font-mono text-[11px] text-white/45" aria-live="polite">
                    {run === "idle" ? `0 of ${total} checked` : `${passed} of ${total} pass`}
                  </p>
                </div>
                <ul className="mt-2 grid gap-1.5">
                  {active.tasks?.map((t, i) => {
                    const revealed = i < shown;
                    const pending = run === "running" && i === shown;
                    return (
                      <li key={t.name} className="flex items-start gap-2 text-sm">
                        {pending ? (
                          <Loader2Icon className="mt-0.5 size-4 shrink-0 animate-spin text-white/40" />
                        ) : revealed ? (
                          passes(t) ? (
                            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircleIcon className="mt-0.5 size-4 shrink-0 text-rose-400" />
                          )
                        ) : (
                          <CircleIcon className="mt-0.5 size-4 shrink-0 text-white/20" />
                        )}
                        <span className={cn(revealed ? "text-white/85" : "text-white/55")}>
                          {t.name}
                          {revealed && !passes(t) && t.detail ? (
                            <span className="block font-mono text-[11px] text-rose-300/80">{t.detail}</span>
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {fixed && run === "done" ? (
                  <div className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm leading-relaxed text-white/75">
                    <p className="text-xs font-semibold text-emerald-300">Why it broke</p>
                    <p className="mt-1">{active.why}</p>
                    <p className="mt-2 text-xs text-white/50">
                      In the beta you write the fix yourself, and only your final submit is graded.{" "}
                      <a href="#join" className="text-white underline underline-offset-4">
                        Join the beta
                      </a>
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            {/* code */}
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                <span className="rounded-md bg-white/6 px-2 py-0.5 font-mono text-xs text-white/75">{active.file}</span>
                <button
                  type="button"
                  onClick={() => runChecks()}
                  disabled={run === "running"}
                  className="flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <PlayIcon className="size-3" /> Run checks
                </button>
              </div>
              <div className="flex-1 overflow-x-auto py-3">
                <pre className="min-w-max font-mono text-[12.5px] leading-6">
                  {active.code?.map((line, i) => {
                    const isBug = active.bug?.includes(i + 1);
                    const fixedLine = fixed ? active.fix?.[i + 1] : undefined;
                    const flagged = isBug && !fixed && run === "done";
                    return (
                      <div
                        key={i}
                        className={cn("flex pr-4", flagged && "bg-rose-500/10", fixedLine !== undefined && "bg-emerald-500/10")}
                      >
                        <span className="w-10 shrink-0 pr-3 text-right text-white/20 select-none">
                          {fixedLine !== undefined ? "+" : i + 1}
                        </span>
                        <span
                          className={cn(
                            flagged ? "text-rose-200" : fixedLine !== undefined ? "text-emerald-200" : "text-white/80",
                          )}
                        >
                          {fixedLine ?? (line || " ")}
                        </span>
                      </div>
                    );
                  })}
                </pre>
              </div>
              <div className="border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/45" aria-live="polite">
                {run === "done" && fixed ? (
                  <span>
                    $ npm test · <span className="text-emerald-400">{passed} passed</span>. Case complete.{" "}
                    <button type="button" onClick={reset} className="text-white/70 underline underline-offset-4 hover:text-white">
                      Undo the fix
                    </button>
                  </span>
                ) : run === "done" ? (
                  <span>
                    $ npm test · <span className="text-emerald-400">{passed} passed</span>,{" "}
                    <span className="text-rose-400">{total - passed} failed</span>.{" "}
                    <button type="button" onClick={applyFix} className="text-white underline underline-offset-4">
                      Show me the fix
                    </button>
                  </span>
                ) : run === "running" ? (
                  <span>$ npm test · running…</span>
                ) : (
                  <span>$ press Run checks to test this code</span>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-1 flex min-h-80 flex-col items-center justify-center gap-3 p-8 text-center lg:col-span-2">
            <LockIcon className="size-6 text-white/30" />
            <p className="font-semibold text-white">
              {active.id}: {active.title}
            </p>
            <p className="max-w-xs text-sm text-white/50">This ticket opens in the private beta, with the rest of the React track.</p>
            <a
              href="#join"
              className="mt-2 flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-zinc-950 hover:opacity-90"
            >
              Join the beta <ArrowUpRightIcon className="size-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
