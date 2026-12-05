/** Poster-style cover art for the first lab. Pure SVG + CSS, no images. */
export function LabCover() {
  return (
    <div className="group relative mx-auto w-full max-w-95 perspective-distant">
      <div className="absolute -inset-10 -z-10 rounded-full bg-brand/25 blur-3xl" aria-hidden />
      <div className="@container relative aspect-3/4 -rotate-2 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(160deg,oklch(0.5_0.2_292),oklch(0.32_0.16_285)_70%)] shadow-2xl shadow-black/60 transition-transform duration-500 group-hover:rotate-0">
        {/* sun-burst stripes */}
        <svg viewBox="0 0 300 400" className="absolute inset-0 size-full opacity-[0.13]" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <path
              key={i}
              d={`M220 300 L${220 + 600 * Math.cos((i * Math.PI) / 9)} ${300 + 600 * Math.sin((i * Math.PI) / 9)} L${220 + 600 * Math.cos((i * Math.PI) / 9 + 0.09)} ${300 + 600 * Math.sin((i * Math.PI) / 9 + 0.09)} Z`}
              fill="black"
            />
          ))}
        </svg>

        {/* React atom with a broken orbit and a bug on it */}
        <svg viewBox="0 0 300 400" className="absolute inset-0 size-full" aria-hidden>
          <g transform="translate(220 300)" fill="none" strokeLinecap="round">
            <ellipse rx="118" ry="42" stroke="#f5efe4" strokeWidth="7" />
            <ellipse rx="118" ry="42" stroke="#f5efe4" strokeWidth="7" transform="rotate(60)" />
            <ellipse
              rx="118"
              ry="42"
              stroke="#ff6b6b"
              strokeWidth="7"
              strokeDasharray="120 26 60 22 400"
              transform="rotate(-60)"
            />
            <circle r="16" fill="#f5efe4" />
            {/* the bug */}
            <g transform="rotate(-60) translate(-62 -36) rotate(18)">
              <ellipse rx="11" ry="14" fill="#111" />
              <circle cy="-15" r="6" fill="#111" />
              <path d="M-10 -5 L-19 -10 M-11 3 L-20 3 M-10 10 L-18 16 M10 -5 L19 -10 M11 3 L20 3 M10 10 L18 16" stroke="#111" strokeWidth="3" />
              <path d="M0 -12 V13" stroke="#ff6b6b" strokeWidth="2" />
            </g>
          </g>
        </svg>

        <div className="grain pointer-events-none absolute inset-0 opacity-60" aria-hidden />

        {/* type */}
        <div className="relative flex h-full flex-col p-6">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-widest text-[#f5efe4]/80 uppercase">
            <span>Lab 01</span>
            <span>100xcoding</span>
          </div>
          <h3
            className="mt-4 font-display text-[19.5cqw] leading-[0.86] text-[#f5efe4] uppercase"
            style={{ textShadow: "4px 4px 0 #120c24" }}
          >
            React
            <br />
            Interview
            <br />
            <span className="text-[#ffd84d]">Labs</span>
          </h3>
          <p className="mt-auto max-w-44 rounded-md bg-[#120c24]/70 px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#f5efe4]">
            Bugs from production.
            <br />
            One attempt each.
          </p>
        </div>
      </div>
    </div>
  );
}
