import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BugIcon,
  EyeOffIcon,
  GraduationCapIcon,
  LayersIcon,
  LightbulbIcon,
  MonitorIcon,
  RocketIcon,
  SparklesIcon,
  TargetIcon,
  TicketIcon,
  WrenchIcon,
} from "lucide-react";
import { Backdrop } from "@/components/landing/backdrop";
import { Faq } from "@/components/landing/faq";
import { SiteFooter } from "@/components/landing/site-footer";
import { plannedTracks } from "@/components/landing/tracks";
import { CaseWindow } from "@/components/v2/case-window";
import { CtaCard } from "@/components/v2/cta-card";
import { SkillMap } from "@/components/v2/skill-map";
import { V2Nav } from "@/components/v2/v2-nav";
import { cn } from "@/lib/utils";

// A design preview of the home page. Kept out of search until it replaces "/".
export const metadata: Metadata = {
  title: "Home (v2 preview)",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

const stats = [
  { n: "6", label: "skills of the job we train", tone: "from-violet-300 to-violet-500" },
  { n: "6", label: "stacks on the roadmap", tone: "from-sky-300 to-sky-500" },
  { n: "1", label: "graded attempt per task", tone: "from-amber-200 to-amber-400" },
  { n: "0", label: "things to install", tone: "from-emerald-300 to-emerald-500" },
];

const why = [
  { tag: "Real work", icon: TicketIcon, tone: "text-amber-300 bg-amber-400/10", hover: "hover:bg-amber-400/4", body: "You practise what the job asks for: someone else's code, a vague report, a deadline." },
  { tag: "Hidden tests", icon: EyeOffIcon, tone: "text-emerald-300 bg-emerald-400/10", hover: "hover:bg-emerald-400/4", body: "Tests you can't see grade your work, the way CI and reviewers do." },
  { tag: "One attempt", icon: TargetIcon, tone: "text-rose-300 bg-rose-400/10", hover: "hover:bg-rose-400/4", body: "Practise as much as you like. The graded submit happens once, like production." },
  { tag: "Learn why", icon: LightbulbIcon, tone: "text-sky-300 bg-sky-400/10", hover: "hover:bg-sky-400/4", body: "Every task ends with the idea behind it, so the next one is easier." },
  { tag: "Any stack", icon: LayersIcon, tone: "text-violet-300 bg-violet-400/10", hover: "hover:bg-violet-400/4", body: "The skills carry over. Frontend, backend, data or design: the job is the same." },
  { tag: "In your browser", icon: MonitorIcon, tone: "text-fuchsia-300 bg-fuchsia-400/10", hover: "hover:bg-fuchsia-400/4", body: "An editor and test runner in the tab. Nothing to install or set up." },
];

const steps = [
  { n: "1", title: "Practise", body: "Take on a real task: a bug, a slow page, code you've never seen. Practice runs are unlimited.", ring: "border-violet-400/60 text-violet-200 shadow-violet-500/30" },
  { n: "2", title: "Get graded", body: "Submit once. Hidden tests judge your work the way a reviewer or CI would.", ring: "border-sky-400/60 text-sky-200 shadow-sky-500/30" },
  { n: "3", title: "Understand", body: "Every task ends with the idea behind it, so you can explain it, not just pass it.", ring: "border-amber-400/60 text-amber-200 shadow-amber-500/30" },
  { n: "4", title: "Level up", body: "Move to harder work and new stacks. The skills carry over; the stack is just the setting.", ring: "border-emerald-400/60 text-emerald-200 shadow-emerald-500/30" },
];

const audience = [
  { icon: GraduationCapIcon, who: "Students who've built things", body: "You can ship a project. Now learn what changes when the code isn't yours." },
  { icon: WrenchIcon, who: "Junior developers", body: "Get faster at debugging and reading a big codebase, the skills your first job leans on." },
  { icon: RocketIcon, who: "Mid-level developers", body: "Sharpen judgment on performance, async and design, the parts that get you to senior." },
];

/** A soft coloured light behind a section. */
function Glow({ className }: { className: string }) {
  return <div className={cn("pointer-events-none absolute -z-10 rounded-full blur-3xl", className)} aria-hidden />;
}

function SectionHead({
  eyebrow,
  eyebrowClass = "text-brand-soft",
  title,
  body,
  className,
}: {
  eyebrow?: string;
  eyebrowClass?: string;
  title: string;
  body?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("reveal max-w-2xl", className)}>
      {eyebrow ? <p className={cn("text-sm font-medium", eyebrowClass)}>{eyebrow}</p> : null}
      <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-balance text-white sm:text-4xl">{title}</h2>
      {body ? <p className="mt-3 text-white/60">{body}</p> : null}
    </div>
  );
}

export default function HomeV2() {
  return (
    <main className="relative isolate flex-1 overflow-x-clip bg-zinc-950">
      <Backdrop height="h-200" />
      <V2Nav />

      {/* hero: the platform promise, and the skills it trains */}
      <section className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-6 pt-16 pb-20 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1 text-xs text-white/70">
            <span className="size-1.5 rounded-full bg-emerald-400" /> A practice platform for developers · private beta
          </p>
          <h1 className="mt-6 text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-white sm:text-6xl lg:text-7xl">
            Become a{" "}
            <span className="bg-linear-to-r from-violet-300 via-fuchsia-300 to-sky-300 bg-clip-text text-transparent">better</span>{" "}
            developer.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            100xcoding is where developers practise the real work of the job: debugging, reading code they didn&rsquo;t
            write, and shipping changes that hold up in review. Not tutorials. Not trivia.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#join"
              className="flex items-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90"
            >
              Join the beta <ArrowUpRightIcon className="size-4" />
            </a>
            <a
              href="#how"
              className="flex items-center gap-1.5 rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-white/85 transition-colors hover:border-white/30 hover:text-white"
            >
              How it works
            </a>
          </div>
        </div>
        <SkillMap />
      </section>

      {/* stats */}
      <section className="border-y border-white/10 bg-white/2">
        <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 px-6 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                "flex flex-col-reverse px-5 py-8",
                i % 2 === 1 && "border-l border-white/10",
                i >= 2 && "border-t border-white/10 sm:border-t-0",
                i === 2 && "sm:border-l",
              )}
            >
              <dt className="mt-1 text-sm text-white/55">{s.label}</dt>
              <dd className={cn("bg-linear-to-b bg-clip-text text-5xl font-semibold tracking-tight text-transparent", s.tone)}>{s.n}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* why: the problem, in a warm band */}
      <section className="relative mt-28 border-y border-amber-200/10 bg-[linear-gradient(180deg,oklch(0.2_0.025_70),oklch(0.16_0.01_70))] py-24">
        <Glow className="-top-20 right-0 h-96 w-160 bg-[radial-gradient(closest-side,oklch(0.8_0.14_75/0.2),transparent)]" />
        <div className="mx-auto w-full max-w-6xl px-6">
          <SectionHead
            eyebrow="Why 100xcoding"
            eyebrowClass="text-amber-300"
            title="Tutorials teach syntax. The job needs judgment."
            body="Watching someone code feels like progress, until you open a real codebase. So we built practice that feels like the job."
          />
          <div className="reveal mt-10 grid overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/60 sm:grid-cols-2 lg:grid-cols-3">
            {why.map((w) => {
              const Icon = w.icon;
              return (
                <div key={w.tag} className={cn("-mt-px -ml-px border-t border-l border-white/10 p-6 transition-colors", w.hover)}>
                  <span className={cn("inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium", w.tone)}>
                    <Icon className="size-3.5" /> {w.tag}
                  </span>
                  <p className="mt-4 leading-relaxed text-white/70">{w.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* how: the platform loop */}
      <section
        id="how"
        className="relative scroll-mt-24 overflow-hidden border-b border-white/10 bg-[linear-gradient(180deg,oklch(0.19_0.04_285),oklch(0.15_0.01_285))] py-24"
      >
        <div className="bg-braces pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_80%_70%_at_50%_0%,black,transparent)]" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-6">
          <SectionHead
            eyebrow="How you get better"
            title="Practise. Get graded. Understand. Level up."
            body="The same loop runs through everything on 100xcoding, whatever you build with."
          />
          <div className="reveal relative mt-14">
            <div
              className="absolute top-5 right-[12%] left-[12%] hidden h-px bg-linear-to-r from-violet-400/60 via-sky-400/60 via-60% to-emerald-400/60 lg:block"
              aria-hidden
            />
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((s) => (
                <li key={s.n} className="relative">
                  <span
                    className={cn(
                      "relative grid size-10 place-items-center rounded-full border bg-zinc-950 font-mono text-sm font-semibold shadow-lg lg:mx-auto",
                      s.ring,
                    )}
                  >
                    {s.n}
                  </span>
                  <h3 className="mt-5 font-semibold text-white lg:text-center">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60 lg:text-center">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* what's inside: features of the platform */}
      <section id="platform" className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 pt-28">
        <Glow className="top-24 -right-40 h-96 w-140 bg-[radial-gradient(closest-side,oklch(0.7_0.13_230/0.24),transparent)]" />
        <SectionHead
          eyebrow="What's inside 100xcoding"
          eyebrowClass="text-sky-300"
          title="One platform, built one feature at a time"
          body="Each feature trains a different part of the job. Labs opens first, in the private beta."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          {/* Labs */}
          <div className="reveal overflow-hidden rounded-2xl bg-linear-to-br from-violet-500/50 via-sky-400/25 to-transparent p-px">
            <div className="h-full rounded-[calc(1rem-1px)] bg-zinc-950 p-7 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-violet-500/15 ring-1 ring-violet-400/30">
                  <BugIcon className="size-5 text-violet-300" />
                </span>
                <h3 className="text-2xl font-semibold tracking-tight text-white">Labs</h3>
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400" /> Opening in the beta
                </span>
              </div>
              <p className="mt-4 max-w-lg leading-relaxed text-white/70">
                Fix real production bugs from a product team&rsquo;s ticket queue. Read the ticket, fix the code in your
                browser, and submit once to hidden tests. Labs is organised in tracks, one per stack.
              </p>
              <p className="mt-6 text-xs font-medium tracking-wider text-white/40 uppercase">Tracks</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                <li className="flex items-center justify-between rounded-lg border border-emerald-400/25 bg-emerald-400/5 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-white">
                    <span className="size-1.5 rounded-full bg-emerald-400" /> React
                  </span>
                  <span className="text-xs text-emerald-300">first to open</span>
                </li>
                {plannedTracks.map((t) => (
                  <li
                    key={t.n}
                    className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2 text-sm"
                  >
                    <span className="flex items-center gap-2 text-white/70">
                      <span className="size-1.5 rounded-full" style={{ background: t.from }} /> {t.title}
                    </span>
                    <span className="text-xs text-white/35">planned</span>
                  </li>
                ))}
              </ul>
              <Link href="/labs" className="group mt-7 flex w-fit items-center gap-1.5 text-sm font-semibold text-white">
                Explore Labs
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* more features */}
          <div className="reveal flex flex-col rounded-2xl border border-dashed border-white/15 bg-white/2 p-7 sm:p-8">
            <span className="grid size-10 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
              <SparklesIcon className="size-5 text-white/50" />
            </span>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white/85">More ways to practise</h3>
            <p className="mt-3 leading-relaxed text-white/60">
              Fixing bugs is one part of the job. More features for the rest of it come after the beta, shaped by what
              beta members ask for.
            </p>
            <div className="mt-6 grid gap-2" aria-hidden>
              {[0, 1].map((i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border border-white/5 p-3">
                  <span className="size-7 rounded-md bg-white/5" />
                  <span className="h-2 flex-1 rounded-full bg-white/5" />
                </div>
              ))}
            </div>
            <p className="mt-auto pt-6 font-mono text-xs text-white/35">Coming after the beta</p>
          </div>
        </div>
      </section>

      {/* a taste of Labs */}
      <section id="case" className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-28 sm:px-6">
        <div className="flex flex-col justify-between gap-6 px-2 sm:flex-row sm:items-end sm:px-0">
          <SectionHead
            eyebrow="Try it"
            title="A taste of Labs"
            body="These tickets come from the React track, the first to open. Every track works the same way: a ticket, a codebase, hidden tests."
          />
          <Link href="/labs/react" className="group flex shrink-0 items-center gap-1.5 text-sm font-semibold text-white">
            See the React track
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="tilt-in mt-10">
          <CaseWindow />
        </div>
      </section>

      {/* who it's for */}
      <section className="relative mx-auto w-full max-w-6xl px-6 pt-28">
        <Glow className="top-10 -left-40 h-80 w-120 bg-[radial-gradient(closest-side,oklch(0.7_0.15_160/0.22),transparent)]" />
        <SectionHead
          eyebrow="Who it's for"
          eyebrowClass="text-emerald-300"
          title="For developers who can already build"
          body="Not your first line of code. The next step: the judgment the job expects."
        />
        <ul className="reveal mt-8 grid gap-4 md:grid-cols-3">
          {audience.map((a) => {
            const Icon = a.icon;
            return (
              <li
                key={a.who}
                className="rounded-2xl border border-emerald-400/15 bg-linear-to-b from-emerald-400/8 to-transparent p-6"
              >
                <span className="grid size-9 place-items-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-400/30">
                  <Icon className="size-4 text-emerald-300" />
                </span>
                <h3 className="mt-5 font-semibold text-white">{a.who}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{a.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <CtaCard />
      <Faq />
      <SiteFooter />
    </main>
  );
}
