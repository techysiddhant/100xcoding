import { LockIcon } from "lucide-react";
import { reactChapters as chapters } from "@/components/landing/tracks";

export function FirstLab() {
  return (
    <section id="chapters" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="reveal">
          <p className="text-sm font-medium text-brand-soft">The chapters</p>
          <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Your first week at Kirana Cart</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
            In the <span className="text-foreground">React lab</span>, you&rsquo;ve just joined
            Kirana Cart as a frontend engineer. Meera, the tech lead, assigns you five tickets, one per chapter. Each one is a
            React bug that real teams ship. Fix it to unlock the next, and learn the idea well enough to explain it
            in a review or an interview.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            {["React 19", "Testing Library", "Runs in your browser", `${chapters.length} chapters, in order`].map((t) => (
              <span key={t} className="rounded-full border border-white/10 bg-white/3 px-3 py-1 text-white/70">
                {t}
              </span>
            ))}
          </div>
        </div>

        <ol className="reveal space-y-2.5">
          {chapters.map((c, i) => {
            const open = i === 0;
            return (
              <li
                key={c.id}
                className={
                  open
                    ? "flex items-center gap-4 rounded-xl border border-white/10 bg-white/3 px-5 py-4 transition-colors hover:border-brand/40"
                    : "flex items-center gap-4 rounded-xl border border-white/5 bg-white/1.5 px-5 py-4"
                }
              >
                <span className="w-14 shrink-0 font-mono text-[11px] text-white/35">Chapter {i + 1}</span>
                <div className={open ? "min-w-0 flex-1" : "min-w-0 flex-1 blur-[3px] select-none"}>
                  <p className="font-mono text-[11px] text-brand-soft/80">{c.id}</p>
                  <p className="mt-0.5 truncate text-sm text-white/90">{c.title}</p>
                </div>
                {open ? (
                  <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-mono text-[11px] text-brand-soft">
                    {c.tag}
                  </span>
                ) : (
                  <LockIcon className="size-4 text-white/30" />
                )}
              </li>
            );
          })}
          <li className="px-5 pt-2 text-xs text-muted-foreground">Each chapter unlocks when you finish the one before. Finish them all to complete the lab.</li>
        </ol>
      </div>
    </section>
  );
}
