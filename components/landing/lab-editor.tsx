"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronRightIcon,
  LockIcon,
  PlusIcon,
  RotateCwIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TerminalSquareIcon,
  XIcon,
} from "lucide-react";
import { MarkBraces } from "@/components/brand/logo";
import { reactTrack } from "@/components/landing/tracks";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const buggy = ["    setQty(qty + 1);", "    setQty(qty + 1);"];
// CART-142 is from the public sample lab, so its fix can be shown. Never demo a launch lab's fix.
const fixed = ["    setQty((q) => q + 1);", "    setQty((q) => q + 1);"];

/** Index of the first editable line in the file (the body of addTwo). */
const EDIT_START = 6;

type Call = { kind: "updater" | "value"; n: number };

/**
 * Understand one line of addTwo's body. Supports what a fix looks like here: a blank line,
 * a comment, setQty(qty + N) or setQty((q) => q + N). Anything else is "unknown".
 */
function parseLine(raw: string): Call | null | "unknown" {
  const line = raw.trim();
  if (line === "" || line.startsWith("//")) return null;
  const call = /^setQty\((.*)\);?$/.exec(line);
  if (!call) return "unknown";
  const arg = call[1].trim();
  const updater = /^\(?\s*([A-Za-z_$][\w$]*)\s*\)?\s*=>\s*\1\s*\+\s*(\d+)$/.exec(arg);
  if (updater) return { kind: "updater", n: Number(updater[2]) };
  const value = /^qty\s*\+\s*(\d+)$/.exec(arg);
  if (value) return { kind: "value", n: Number(value[1]) };
  return "unknown";
}

/**
 * Run one click of addTwo the way React does: updates in one event are batched, so every
 * `qty` in the handler is the value from the last render, while updater functions chain.
 */
function simulate(body: string[]): { added: number } | { error: number } {
  const start = 0;
  let next = start;
  for (let i = 0; i < body.length; i++) {
    const call = parseLine(body[i]);
    if (call === "unknown") return { error: EDIT_START + i + 1 };
    if (!call) continue;
    next = call.kind === "updater" ? next + call.n : start + call.n;
  }
  return { added: next - start };
}

const tests = [
  { name: "renders with 0 in cart", check: () => true },
  { name: "Add 2 adds two items", check: (added: number) => added === 2 },
  { name: "three taps add six", check: (added: number) => added * 3 === 6 },
];

function code(lines: string[]) {
  return [
    'import { useState } from "react";',
    "",
    "export function Cart() {",
    "  const [qty, setQty] = useState(0);",
    "",
    "  function addTwo() {",
    ...lines,
    "  }",
    "",
    "  return (",
    "    <button onClick={addTwo}>",
    "      Add 2 · {qty} in cart",
    "    </button>",
    "  );",
    "}",
  ];
}

const TOKEN =
  /("[^"]*"|\b(?:import|from|export|function|const|return)\b|\b\d+\b|<\/?[a-z]+|\/?>|\bset[A-Z]\w*|\buse[A-Z]\w*|=>)/g;

function Highlight({ line }: { line: string }) {
  const parts = line.split(TOKEN);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        let cls = "";
        if (p.startsWith('"')) cls = "text-[#a5d6a7]";
        else if (/^(import|from|export|function|const|return)$/.test(p)) cls = "text-[#c792ea]";
        else if (/^\d+$/.test(p)) cls = "text-[#f78c6c]";
        else if (/^<\/?[a-z]+$|^\/?>$/.test(p)) cls = "text-[#89ddff]";
        else if (/^(set|use)[A-Z]/.test(p)) cls = "text-[#82aaff]";
        else if (p === "=>") cls = "text-[#c792ea]";
        return (
          <span key={i} className={cls}>
            {p}
          </span>
        );
      })}
    </>
  );
}

export function LabEditor() {
  const [body, setBody] = useState(buggy);
  const [ran, setRan] = useState<ReturnType<typeof simulate> | null>(null);
  const [running, setRunning] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const isBuggy = body.every((l, i) => l === buggy[i]);
  const lines = code(body);
  const results =
    ran && "added" in ran ? tests.map((t) => ({ name: t.name, pass: t.check(ran.added) })) : null;
  const passing = results ? results.filter((r) => r.pass).length : 0;
  const allPass = passing === tests.length;
  const live = simulate(body);
  const liveFixed = "added" in live && live.added === 2;

  function run() {
    setRunning(true);
    if (timer.current) clearTimeout(timer.current);
    // Snapshot the code now, so edits during the run don't change its result.
    const outcome = simulate(body);
    timer.current = setTimeout(() => {
      setRan(outcome);
      setRunning(false);
      const passed = "added" in outcome ? tests.filter((t) => t.check(outcome.added)).length : 0;
      track("demo_tests_run", { passing: passed, edited: !isBuggy });
      if (passed === tests.length && !celebrated) {
        setCelebrated(true);
        track("demo_tests_passed", {});
      }
    }, 700);
  }

  function edit(i: number, value: string) {
    // Cancel a run in progress so its results can't land on code it never ran.
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    setRan(null);
    setBody((b) => b.map((l, j) => (j === i ? value : l)));
  }

  function toggleFix() {
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    setRan(null);
    setBody(isBuggy ? fixed : buggy);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141416] shadow-2xl shadow-black/60">
      {/* browser tabs */}
      <div className="flex items-end gap-2 bg-[#1c1c1f] px-3 pt-2.5">
        <div className="flex gap-1.5 pr-3 pb-3">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex min-w-0 items-center gap-2 rounded-t-lg bg-[#2a2a2e] px-3 py-2 text-xs text-white/90 sm:w-64">
          <MarkBraces className="size-3.5 shrink-0 text-zinc-700 [--brand-accent:var(--color-brand)] [--brand-ink:white]" />
          <span className="truncate">CART-142 · Labs · React</span>
          <XIcon className="ml-auto size-3 shrink-0 text-white/40" />
        </div>
        <div className="hidden items-center gap-2 px-3 py-2 text-xs text-white/40 sm:flex">
          <span className="h-3 w-px bg-white/15" />
          Labs · 100xcoding
        </div>
        <PlusIcon className="mb-2 hidden size-4 text-white/40 sm:block" />
      </div>

      {/* address bar */}
      <div className="flex items-center gap-3 border-b border-white/5 bg-[#2a2a2e] px-3 py-2">
        <ArrowLeftIcon className="size-4 text-white/50" />
        <ArrowRightIcon className="hidden size-4 text-white/25 sm:block" />
        <RotateCwIcon className="hidden size-3.5 text-white/50 sm:block" />
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-[#1c1c1f] px-3 py-1.5 text-xs">
          <SlidersHorizontalIcon className="size-3 shrink-0 text-white/40" />
          <span className="truncate text-white/50">
            <span className="text-white/90">100xcoding.com</span>/learn/react-real-bugs/cart-142
          </span>
        </div>
        <span className="grid size-6 place-items-center rounded-full bg-brand/30 text-[10px] font-semibold text-brand-soft">
          Y
        </span>
      </div>

      {/* lab app bar */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5 text-[13px]">
        <ArrowLeftIcon className="size-3.5 text-white/40" />
        <span className="shrink-0 whitespace-nowrap text-white/40">Chapter 1 of {reactTrack.chapters} ·</span>
        <span className="truncate text-white/90">The &ldquo;Add 2&rdquo; button only adds one item</span>
        <span className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-white/60 sm:flex">
          <LockIcon className="size-3" /> Limited graded submits
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        {/* left: tasks + ticket */}
        <aside className="space-y-5 border-b border-white/10 p-4 text-[13px] md:border-r md:border-b-0">
          <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5">
            <ChevronRightIcon className="size-3.5 text-white/50" />
            <span className="text-white/90">Your tasks</span>
            <span className={cn("ml-1 text-white/40", allPass && "text-emerald-400")}>
              {passing} of {tests.length} pass
            </span>
          </div>
          <div>
            <h4 className="text-base font-semibold text-white">The ticket</h4>
            <p className="mt-2 leading-relaxed text-white/60">
              <span className="font-semibold text-white/90">CART-142: Add 2 adds one.</span> Assigned to
              you by Meera.
            </p>
            <p className="mt-3 leading-relaxed text-white/60">
              <span className="font-semibold text-white/90">Support</span>, 6:12 pm: &ldquo;Customers tap
              Add 2 and get one. Orders are going out short all evening.&rdquo;
            </p>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-[11.5px] leading-5 text-white/60">
            {"18:12:04 tap  add-two\n18:12:04 cart qty: 0 → 1\n18:12:04 expected: 2"}
          </pre>
        </aside>

        {/* right: editor */}
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2 font-mono text-xs">
            <span className="rounded-md bg-white/10 px-2 py-1 text-white">Cart.jsx</span>
            <span className="hidden px-2 py-1 text-white/40 sm:inline">Cart.test.jsx</span>
            <span className="hidden px-2 py-1 text-white/40 sm:inline">repro.md</span>
            <button
              type="button"
              onClick={toggleFix}
              className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full border whitespace-nowrap border-white/15 px-3 py-1 font-sans text-xs text-white/80 transition-colors hover:border-brand/60 hover:text-white"
            >
              <SparklesIcon className="size-3 text-brand-soft" />
              {isBuggy ? "Show me the fix" : "Reset"}
            </button>
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 whitespace-nowrap py-1 font-sans text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {running ? <RotateCwIcon className="size-3 animate-spin" /> : null}
              Run tests
            </button>
          </div>

          <pre className="flex-1 overflow-x-auto py-3 font-mono text-[12.5px] leading-6">
            {lines.map((line, i) => {
              const editable = i >= EDIT_START && i < EDIT_START + body.length;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex pr-4",
                    editable && (liveFixed ? "bg-emerald-500/10" : "bg-rose-500/10"),
                  )}
                >
                  <span className="w-12 shrink-0 pr-4 text-right text-white/25 select-none">{i + 1}</span>
                  {editable ? (
                    <input
                      value={line}
                      onChange={(e) => edit(i - EDIT_START, e.target.value)}
                      spellCheck={false}
                      autoComplete="off"
                      aria-label={`Edit line ${i + 1}`}
                      className="min-w-0 flex-1 rounded-sm bg-transparent text-[#82aaff] caret-brand-soft outline-none focus-visible:ring-1 focus-visible:ring-brand/60"
                    />
                  ) : (
                    <span className="text-white/80">
                      <Highlight line={line} />
                    </span>
                  )}
                </div>
              );
            })}
          </pre>

          {/* terminal */}
          <div className="border-t border-white/10 px-4 py-3 font-mono text-xs">
            <div className="flex items-center gap-2 font-sans text-white/60">
              <TerminalSquareIcon className="size-3.5" />
              Terminal
              {!ran ? (
                <span className="text-white/35">
                  Lines 7 and 8 are editable. Fix them, then run the tests.
                </span>
              ) : null}
            </div>
            {ran && "error" in ran ? (
              <p className="mt-2 text-rose-300">
                Line {ran.error}: this demo only understands <span className="text-white/80">setQty(...)</span>{" "}
                calls. Try <span className="text-white/80">{"setQty((q) => q + 1);"}</span>
              </p>
            ) : null}
            {results ? (
              <ul className="mt-2 space-y-1">
                {results.map((r, i) => (
                  <li
                    key={r.name}
                    className="flex items-center gap-2 animate-in fade-in slide-in-from-left-1 fill-mode-both"
                    style={{ animationDelay: `${i * 120}ms` }}
                  >
                    {r.pass ? (
                      <CheckIcon className="size-3.5 text-emerald-400" />
                    ) : (
                      <XIcon className="size-3.5 text-rose-400" />
                    )}
                    <span className={r.pass ? "text-white/70" : "text-rose-300"}>{r.name}</span>
                  </li>
                ))}
                <li className={cn("pt-1", allPass ? "text-emerald-400" : "text-white/50")}>
                  {passing}/{tests.length} passing
                  {allPass
                    ? " · ready to submit"
                    : " · React batched both updates, and both read the same qty"}
                </li>
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
