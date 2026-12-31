import type { ReactNode } from "react";
import type { Lab } from "@/lib/content/schema";
import { posterOf } from "@/lib/queue";

const CREAM = "#f5efe4";

/** Cover drawings, centred on 0,0 and about 190 wide. `ground` is the poster's colour. */
const DRAWINGS: Record<string, (ground: string) => ReactNode> = {
  /** An atom with a broken orbit. */
  atom: () => (
    <>
      <ellipse rx="112" ry="40" />
      <ellipse rx="112" ry="40" transform="rotate(60)" />
      <ellipse rx="112" ry="40" stroke="#ff6b6b" strokeDasharray="120 26 60 22 400" transform="rotate(-60)" />
      <circle r="16" fill={CREAM} stroke="none" />
    </>
  ),
  /** A rack of servers with one knocked loose. */
  servers: (ground) => (
    <>
      <rect x="-84" y="-94" width="168" height="48" rx="9" />
      <path d="M-60 -70h34M24 -70h.1M42 -70h.1M60 -70h.1" />
      <rect x="-84" y="46" width="168" height="48" rx="9" />
      <path d="M-60 70h34M24 70h.1M42 70h.1M60 70h.1" />
      <g stroke="#ff8080" transform="translate(-26 0) rotate(-7)">
        <rect x="-84" y="-24" width="168" height="48" rx="9" fill={ground} />
        <path d="M-60 0h26l9 -12l12 24l9 -12h64" />
      </g>
    </>
  ),
};

function Drawing({ lab, transform }: { lab: Lab; transform?: string }) {
  const { art, colour } = posterOf(lab);
  const draw = DRAWINGS[art] ?? DRAWINGS[lab.runtime === "node" ? "servers" : "atom"];
  return (
    <g transform={transform} fill="none" stroke={CREAM} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      {draw(colour)}
    </g>
  );
}

// Eighteen thin rays from behind the drawing.
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const at = (angle: number) => `${Math.round(600 * Math.cos(angle))} ${Math.round(600 * Math.sin(angle))}`;
  return `M0 0L${at((i * Math.PI) / 9)}L${at((i * Math.PI) / 9 + 0.09)}Z`;
}).join("");

/** A lab's cover. It fills its box; `crop` says which part stays when the box isn't 3 by 4. */
export function LabPoster({ lab, crop = "xMidYMid", className }: { lab: Lab; crop?: "xMidYMid" | "xMidYMin"; className?: string }) {
  const { title, colour } = posterOf(lab);
  const words = title.toUpperCase().split(/\s+/);
  // Anton's capitals are a bit under half as wide as they are tall; long words get smaller type.
  const size = Math.min(76, 262 / (Math.max(...words.map((w) => w.length)) * 0.5));
  return (
    <svg role="img" aria-label={`${title} lab cover`} viewBox="0 0 300 400" preserveAspectRatio={`${crop} slice`} className={className}>
      <rect width="300" height="400" fill={colour} />
      <path d={RAYS} transform="translate(206 298)" fillOpacity=".15" />
      <Drawing lab={lab} transform="translate(206 298)" />
      <text x="22" y="34" fontSize="10" letterSpacing="1.5" fill={CREAM} className="font-mono">
        LAB {String(lab.order).padStart(2, "0")}
      </text>
      {words.map((word, i) => (
        <g key={i} fontSize={size} className="font-display">
          <text x="20" y={36 + size * (i + 1)} fillOpacity=".78">
            {word}
          </text>
          <text x="17" y={33 + size * (i + 1)} fill={i > 0 && i === words.length - 1 ? "#ffd84d" : CREAM}>
            {word}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Just the cover's drawing, for on top of the lab's colour. */
export function LabDrawing({ lab, className }: { lab: Lab; className?: string }) {
  return (
    <svg aria-hidden viewBox="-125 -112 250 224" className={className}>
      <Drawing lab={lab} />
    </svg>
  );
}
