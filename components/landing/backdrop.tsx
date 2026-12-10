/** The aurora glow and braces pattern behind the top of every marketing page. */
export function Backdrop({ height = "h-275" }: { height?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 ${height}`} aria-hidden>
      <div className="absolute -top-80 left-1/2 h-180 w-300 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(0.55_0.22_290/0.45),transparent)] blur-2xl" />
      <div className="absolute top-10 left-[12%] h-90 w-105 rounded-full bg-[radial-gradient(closest-side,oklch(0.6_0.15_220/0.18),transparent)] blur-2xl" />
      <div className="bg-braces absolute inset-0" />
    </div>
  );
}
