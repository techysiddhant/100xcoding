import { SignUpActions, type SignUpSource } from "@/components/landing/sign-up-actions";

/** The closing call to action. Every marketing page ends with it. */
export function BetaCta({
  source,
  title = "Join the beta.",
  body = "Labs opens with React. We're letting people in a few at a time, so we can listen closely and ship fast. Free while the beta lasts.",
}: {
  source: SignUpSource;
  title?: string;
  body?: string;
}) {
  return (
    <section id="join" className="mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-16">
      <div className="reveal relative isolate overflow-hidden rounded-[2rem] border border-white/10 px-6 py-20 text-center sm:px-12">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_90%_at_50%_110%,oklch(0.55_0.22_290/0.55),transparent)]" />
        <div className="grain absolute inset-0 -z-10 opacity-25" />

        <h2 className="text-gradient text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">{title}</h2>
        <p className="mx-auto mt-5 max-w-lg text-white/70">{body}</p>
        <SignUpActions source={source} className="mt-9 justify-center" />
      </div>
    </section>
  );
}
