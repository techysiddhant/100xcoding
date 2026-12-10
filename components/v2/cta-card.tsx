import { CheckIcon } from "lucide-react";
import { SignUpActions } from "@/components/landing/sign-up-actions";

const perks = [
  "Practise the real work, graded by hidden tests",
  "Labs first, starting with the React track",
  "Free while the beta lasts",
];

/** The closing call to action: a deep purple card with Sign up. */
export function CtaCard() {
  return (
    <section id="join" className="mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24">
      <div className="relative overflow-hidden rounded-3xl border border-brand/30 bg-[linear-gradient(140deg,oklch(0.34_0.15_290),oklch(0.2_0.08_285)_55%,oklch(0.15_0.03_280))] shadow-2xl shadow-brand/10">
        <div className="bg-braces pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div
          className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-[radial-gradient(closest-side,oklch(0.75_0.17_300/0.45),transparent)] blur-2xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-[radial-gradient(closest-side,oklch(0.7_0.12_210/0.25),transparent)] blur-2xl"
          aria-hidden
        />

        <div className="relative p-8 sm:p-12 lg:p-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Now in beta
            </p>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-balance text-white sm:text-5xl">
              Get better at the real work
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/70">
              We&rsquo;re letting people into the beta a few at a time. Sign up and start with Labs.
            </p>
            <ul className="mt-6 grid gap-2 text-sm text-white/80">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2.5">
                  <span className="grid size-5 place-items-center rounded-full bg-emerald-400/15">
                    <CheckIcon className="size-3 text-emerald-300" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <SignUpActions source="v2" className="mt-8" />
          </div>

        </div>
      </div>
    </section>
  );
}
