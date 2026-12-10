import Link from "next/link";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import { LoopStepper } from "@/components/landing/loop-stepper";
import { SpotlightCard } from "@/components/landing/motion";

/** How 100xcoding makes you better: the practice loop, and the features that run it. */
export function GrowthLoop() {
  return (
    <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="reveal max-w-2xl">
        <p className="text-sm font-medium text-brand-soft">How it works</p>
        <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
          How you get better on 100xcoding.
        </h2>
      </div>

      <LoopStepper />

      <div className="mt-20 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <SpotlightCard className="reveal">
          <Link href="/labs" className="flex h-full flex-col p-7">
            <span className="flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" /> Opening in the beta
            </span>
            <h3 className="mt-5 text-3xl font-semibold tracking-[-0.03em]">Labs</h3>
            <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
              Fix real production bugs from a product team&rsquo;s ticket queue. Read the ticket, fix the
              code in your browser, run it freely, and submit to hidden tests. First lab: React.
            </p>
            <span className="group mt-8 flex w-fit items-center gap-1.5 text-sm font-semibold text-white">
              Explore Labs
              <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </SpotlightCard>

        <div className="reveal flex flex-col rounded-3xl border border-dashed border-white/15 p-7">
          <SparklesIcon className="size-5 text-white/40" />
          <h3 className="mt-5 text-xl font-semibold tracking-tight text-white/80">More ways to practise</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Labs is the first part of 100xcoding. More features for the rest of the job come after the
            beta, shaped by what beta members ask for.
          </p>
          <p className="mt-auto pt-6 font-mono text-xs text-white/35">Coming after the beta</p>
        </div>
      </div>
    </section>
  );
}
