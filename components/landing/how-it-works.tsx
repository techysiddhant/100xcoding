const steps = [
  { title: "Read the ticket", body: "A complaint, a few logs, and the code that broke." },
  { title: "Reproduce it", body: "Make the bug happen on purpose in the editor." },
  { title: "Fix and run", body: "Change the code. Run it against the checks as often as you like." },
  { title: "Submit", body: "Hidden tests grade it in a fresh sandbox. The next chapter unlocks." },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-28">
      <div className="reveal max-w-2xl">
        <p className="text-sm font-medium text-brand-soft">How a chapter works</p>
        <h2 className="text-gradient mt-3 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
          Four steps. One real fix.
        </h2>
      </div>

      <ol className="relative mt-16 grid gap-10 lg:grid-cols-4 lg:gap-6">
        {/* connecting line */}
        <div
          className="absolute top-5 right-0 left-5 hidden h-px bg-linear-to-r from-brand via-brand/40 to-transparent lg:block"
          aria-hidden
        />
        <div
          className="absolute top-5 bottom-0 left-5 w-px bg-linear-to-b from-brand via-brand/40 to-transparent lg:hidden"
          aria-hidden
        />
        {steps.map((s, i) => (
          <li key={s.title} className="reveal relative pl-16 lg:pt-16 lg:pl-0">
            <span className="absolute top-0 left-0 grid size-10 place-items-center rounded-full border border-brand/40 bg-zinc-950 font-mono text-sm text-brand-soft shadow-[0_0_24px_-4px] shadow-brand/60">
              {i + 1}
            </span>
            <h3 className="text-lg font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
