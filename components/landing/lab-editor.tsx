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
import { cn } from "@/lib/utils";

const buggy = ["    setQty(qty + 1);", "    setQty(qty + 1);"];
const fixed = ["    setQty((q) => q + 1);", "    setQty((q) => q + 1);"];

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

const tests = [
  { name: "renders with 0 in cart", passWhenBuggy: true },
  { name: "Add 2 adds two items", passWhenBuggy: false },
  { name: "three fast taps add six", passWhenBuggy: false },
];

export function LabEditor() {
  const [isFixed, setIsFixed] = useState(false);
  const [ran, setRan] = useState(false);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const results = tests.map((t) => ({ ...t, pass: isFixed || t.passWhenBuggy }));
  const passing = ran ? results.filter((r) => r.pass).length : 0;
  const lines = code(isFixed ? fixed : buggy);

  function run() {
    setRunning(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setRan(true);
      setRunning(false);
    }, 700);
  }

  function toggleFix() {
    // Cancel a run in progress so its results can't land on code it never ran.
    if (timer.current) clearTimeout(timer.current);
    setRunning(false);
    setIsFixed((v) => !v);
    setRan(false);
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
          <span className="truncate">CART-142 · React interview labs</span>
          <XIcon className="ml-auto size-3 shrink-0 text-white/40" />
        </div>
        <div className="hidden items-center gap-2 px-3 py-2 text-xs text-white/40 sm:flex">
          <span className="h-3 w-px bg-white/15" />
          My labs · 100xcoding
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
            <span className="text-white/90">100xcoding.com</span>/labs/react-interview/01-add-two
          </span>
        </div>
        <span className="grid size-6 place-items-center rounded-full bg-brand/30 text-[10px] font-semibold text-brand-soft">
          Y
        </span>
      </div>

      {/* lab app bar */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5 text-[13px]">
        <ArrowLeftIcon className="size-3.5 text-white/40" />
        <span className="shrink-0 whitespace-nowrap text-white/40">Case 1 ·</span>
        <span className="truncate text-white/90">The &ldquo;Add 2&rdquo; button only adds one item</span>
        <span className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-white/60 sm:flex">
          <LockIcon className="size-3" /> 1 graded attempt
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        {/* left: tasks + ticket */}
        <aside className="space-y-5 border-b border-white/10 p-4 text-[13px] md:border-r md:border-b-0">
          <div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5">
            <ChevronRightIcon className="size-3.5 text-white/50" />
            <span className="text-white/90">Your tasks</span>
            <span className={cn("ml-1 text-white/40", ran && passing === 3 && "text-emerald-400")}>
              {passing} of 3 pass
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
              {isFixed ? "Undo fix" : "Try the fix"}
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
              const changed = i === 6 || i === 7;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex pr-4",
                    changed && !isFixed && "bg-rose-500/10",
                    changed && isFixed && "bg-emerald-500/10",
                  )}
                >
                  <span className="w-12 shrink-0 pr-4 text-right text-white/25 select-none">{i + 1}</span>
                  <span className="text-white/80">
                    <Highlight line={line} />
                  </span>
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
                  Make it happen on purpose, fix it, then run the tests.
                </span>
              ) : null}
            </div>
            {ran ? (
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
                <li className={cn("pt-1", passing === 3 ? "text-emerald-400" : "text-white/50")}>
                  {passing}/3 passing
                  {passing === 3 ? " · ready to submit" : " · React batched both updates from the same qty"}
                </li>
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
