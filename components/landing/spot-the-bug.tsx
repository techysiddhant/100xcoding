"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  MousePointerClickIcon,
  RotateCcwIcon,
  XCircleIcon,
} from "lucide-react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const lines = [
  "function CartNotes({ items, onRemove }) {",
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
];

/** Zero-based index of the line with the bug. */
const BUG = 4;

/** Lines worth a specific nudge when clicked. Everything else gets the general hint. */
const nudges: Record<number, string> = {
  3: "Close. Mapping over items is fine, but look at what this line hands to the next one.",
  6: "The input is the victim, not the cause. Why does React reuse the wrong one?",
  7: "Removing by id is right. The problem is how React tells the rows apart.",
};

const GENERAL_HINT =
  "That line is fine. Hint: how does React know which row is which?";

type State =
  | { status: "playing" }
  | { status: "wrong"; line: number }
  | { status: "solved"; tries: number }
  | { status: "revealed" };

/** A tiny real bug: click the line that causes it. Sits between the hero demo and the rest of the page. */
export function SpotTheBug() {
  const [state, setState] = useState<State>({ status: "playing" });
  const [tries, setTries] = useState(0);
  const done = state.status === "solved" || state.status === "revealed";

  function pick(i: number) {
    if (done) return;
    const attempt = tries + 1;
    setTries(attempt);
    if (i === BUG) {
      setState({ status: "solved", tries: attempt });
      track("spot_bug_answered", { correct: true, attempt });
    } else {
      setState({ status: "wrong", line: i });
      track("spot_bug_answered", { correct: false, attempt });
    }
  }

  function reveal() {
    setState({ status: "revealed" });
    track("spot_bug_revealed", { attempts: tries });
  }

  function reset() {
    setState({ status: "playing" });
    setTries(0);
  }

  return (
    <section
      id="spot-the-bug"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 pt-28"
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div className="reveal lg:sticky lg:top-28">
          <p className="text-sm font-medium text-brand-soft">Your turn</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
            Spot the bug.
          </h2>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/2.5 p-5 text-sm">
            <p className="font-mono text-[11px] text-brand-soft/80">
              CART-161 · from support
            </p>
            <p className="mt-2 leading-relaxed text-white/75">
              &ldquo;I wrote a note on the first item, then removed it. Now its
              note is on the second item.&rdquo;
            </p>
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <MousePointerClickIcon className="size-4 text-brand-soft" />
            Click the line that causes it.
          </p>
        </div>

        <div className="reveal min-w-0">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141416]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/50">
              CartNotes.jsx
              {tries > 0 && !done ? (
                <span className="ml-auto font-sans text-white/35">
                  Tries: {tries}
                </span>
              ) : null}
            </div>
            <div className="overflow-x-auto">
              <ol
                className="min-w-max py-2 font-mono text-[12.5px] leading-6"
                aria-label="Code. Choose the line with the bug."
              >
                {lines.map((line, i) => {
                  const isBug = i === BUG;
                  const isWrong = state.status === "wrong" && state.line === i;
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => pick(i)}
                        disabled={done}
                        aria-label={`Line ${i + 1}: ${line.trim()}`}
                        className={cn(
                          "flex w-full pr-4 text-left transition-colors",
                          !done &&
                            "hover:bg-white/6 focus-visible:bg-white/6 focus-visible:outline-none",
                          isWrong && "bg-rose-500/10",
                          done && isBug && "bg-emerald-500/15",
                        )}
                      >
                        <span className="w-12 shrink-0 pr-4 text-right text-white/25 select-none">
                          {i + 1}
                        </span>
                        <span
                          className={cn(
                            "whitespace-pre",
                            done && isBug
                              ? "text-emerald-300"
                              : "text-white/80",
                          )}
                        >
                          {line}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div className="mt-4 min-h-24" aria-live="polite">
            {state.status === "wrong" ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/5 p-4 text-sm">
                <XCircleIcon className="mt-0.5 size-4 shrink-0 text-rose-300" />
                <div className="flex-1">
                  <p className="text-white/80">
                    {nudges[state.line] ?? GENERAL_HINT}
                  </p>
                  {tries >= 2 ? (
                    <button
                      type="button"
                      onClick={reveal}
                      className="mt-2 text-xs text-white/50 underline underline-offset-4 hover:text-white"
                    >
                      Show me the answer
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {done ? (
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/5 p-5 text-sm">
                <p className="flex items-center gap-2 font-medium text-white">
                  <CheckCircle2Icon className="size-4 text-emerald-300" />
                  {state.status === "solved"
                    ? state.tries === 1
                      ? "First try. Nice."
                      : `Found it in ${state.tries} tries.`
                    : "It's line 5."}
                </p>
                <p className="mt-2 leading-relaxed text-white/70">
                  React matches list items by{" "}
                  <code className="rounded bg-white/10 px-1 font-mono">
                    key
                  </code>
                  . With the index as the key, removing the first item gives the
                  second item key{" "}
                  <code className="rounded bg-white/10 px-1 font-mono">0</code>,
                  so React keeps the first row&rsquo;s input, and its typed
                  note, for it. The fix:{" "}
                  <code className="rounded bg-white/10 px-1 font-mono text-emerald-300">
                    {"key={item.id}"}
                  </code>
                  .
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link
                    href="/labs/react"
                    className="group flex items-center gap-1.5 font-semibold text-white"
                  >
                    See the React lab
                    <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={reset}
                    className="flex items-center gap-1.5 text-white/50 hover:text-white"
                  >
                    <RotateCcwIcon className="size-3.5" /> Try again
                  </button>
                </div>
                <p className="mt-4 text-xs text-white/45">
                  In Labs, you don&rsquo;t just find it: you fix it, and hidden
                  tests check your fix.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
