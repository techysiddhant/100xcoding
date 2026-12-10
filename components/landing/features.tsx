import { CheckIcon, LockIcon, MessageSquareIcon } from "lucide-react";
import { SpotlightCard } from "@/components/landing/motion";

const topics = [
  "React state",
  "key={index}",
  "effect cleanup",
  "async/await",
  "closures",
  "Node streams",
  "API timeouts",
  "TypeScript narrowing",
  "SQL indexes",
  "N+1 queries",
  "caching",
  "race conditions",
];

export function TopicMarquee() {
  const row = [...topics, ...topics];
  return (
    <div className="relative overflow-hidden border-y border-white/5 py-5 mask-[linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="animate-marquee flex w-max gap-3">
        {row.map((t, i) => (
          <span
            key={i}
            className="rounded-full border border-white/10 bg-white/3 px-4 py-1.5 font-mono text-[13px] whitespace-nowrap text-white/60"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function CardText({ title, body }: { title: string; body: string }) {
  return (
    <div className="relative p-7">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

export function Features() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-28">
      <div className="reveal mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium text-brand-soft">Why Labs works</p>
        <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
          Built like a job, not a quiz.
        </h2>
      </div>

      <div className="mt-14 grid gap-4 lg:grid-cols-6">
        {/* tickets */}
        <SpotlightCard className="reveal lg:col-span-4">
          <CardText
            title="Real tickets, not trivia"
            body="Every lab is a story: a product team, a codebase, and a queue of bug tickets with complaints, logs and code that shipped. You fix what broke, the way you would at work."
          />
          <div className="relative h-44 px-7">
            {[
              { id: "CART-142", t: "“Add 2” only adds one item", r: "-rotate-2", x: "left-7", c: "bg-[#1d1b26]" },
              { id: "FEED-203", t: "Welcome toast shows twice", r: "rotate-1", x: "left-[18%] sm:left-[35%]", c: "bg-[#211e2c]" },
              { id: "SEARCH-311", t: "Results for an old query", r: "-rotate-1", x: "left-[36%] sm:left-[62%]", c: "bg-[#262233]" },
            ].map((k) => (
              <div
                key={k.id}
                className={`absolute top-2 ${k.x} ${k.r} w-56 rounded-xl border border-white/10 ${k.c} p-4 shadow-xl shadow-black/40 transition-transform duration-500 group-hover:-translate-y-1.5`}
              >
                <p className="font-mono text-[11px] text-brand-soft">{k.id}</p>
                <p className="mt-1 truncate text-sm text-white/90">{k.t}</p>
                <div className="mt-3 flex gap-1.5">
                  <span className="h-1.5 w-16 rounded-full bg-white/10" />
                  <span className="h-1.5 w-10 rounded-full bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        {/* one attempt */}
        <SpotlightCard className="reveal lg:col-span-2">
          <CardText
            title="Run free. Submits count."
            body="Run your code as often as you like. Graded submits are limited, so each one counts, like a real review."
          />
          <div className="flex items-center justify-center pb-8">
            <div className="relative grid size-32 place-items-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                <circle cx="50" cy="50" r="44" fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="var(--color-brand)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="276"
                  strokeDashoffset="0"
                />
              </svg>
              <div className="text-center">
                <p className="text-3xl font-semibold">∞</p>
                <p className="text-[11px] text-muted-foreground">free runs</p>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* hidden tests */}
        <SpotlightCard className="reveal lg:col-span-2">
          <CardText
            title="Hidden tests decide"
            body="Your fix runs against tests you can't see, in a fresh sandbox. No guessing the grader."
          />
          <ul className="space-y-2 px-7 pb-7 font-mono text-xs">
            {["handles rapid taps", "no stale reads", "cleans up on unmount"].map((t, i) => (
              <li key={t} className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                {i === 0 ? (
                  <CheckIcon className="size-3.5 text-emerald-400" />
                ) : (
                  <LockIcon className="size-3.5 text-white/30" />
                )}
                <span className={i === 0 ? "text-white/80" : "text-white/30 blur-[2px]"}>{t}</span>
              </li>
            ))}
          </ul>
        </SpotlightCard>

        {/* explain it */}
        <SpotlightCard className="reveal lg:col-span-2">
          <CardText
            title="Learn the why"
            body="Every chapter ends with the idea behind it, so you can explain the fix out loud."
          />
          <div className="space-y-2 px-7 pb-7 text-[13px]">
            <div className="flex items-start gap-2">
              <MessageSquareIcon className="mt-0.5 size-3.5 shrink-0 text-white/40" />
              <p className="rounded-2xl rounded-tl-sm bg-white/6 px-3 py-2 text-white/80">
                Why does calling it twice only add one?
              </p>
            </div>
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand/20 px-3 py-2 text-brand-soft">
              Both calls read the same <code className="font-mono">qty</code> from this render. Use the
              updater form.
            </p>
          </div>
        </SpotlightCard>

        {/* zero setup */}
        <SpotlightCard className="reveal lg:col-span-2">
          <CardText
            title="Zero setup"
            body="Editor, preview and tests in one browser tab. Open a chapter and start fixing."
          />
          <div className="mx-7 mb-7 overflow-hidden rounded-xl border border-white/10 bg-black/30">
            <div className="flex gap-1.5 border-b border-white/10 px-3 py-2">
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
              <span className="size-2 rounded-full bg-white/15" />
            </div>
            <div className="space-y-1.5 p-3 font-mono text-[11px] text-white/50">
              <p>
                <span className="text-brand-soft">$</span> open chapter 1
              </p>
              <p className="text-emerald-400">✓ editor ready, tests loaded</p>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
