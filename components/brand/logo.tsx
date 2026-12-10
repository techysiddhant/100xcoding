import { cn } from "@/lib/utils";

/**
 * The 100xcoding logo: the { x } "Braces" mark and the wordmark.
 * The tile uses currentColor; --brand-ink and --brand-accent colour the strokes.
 */

type MarkProps = { className?: string; accent?: string };

/** The mark: { x }, code that multiplies you. */
export function MarkBraces({ className, accent = "var(--brand-accent)" }: MarkProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="12" fill="currentColor" />
      <path
        d="M15 11 C10 11 11 17 11 20 C11 22 9.5 24 8 24 C9.5 24 11 26 11 28 C11 31 10 37 15 37 M33 11 C38 11 37 17 37 20 C37 22 38.5 24 40 24 C38.5 24 37 26 37 28 C37 31 38 37 33 37"
        fill="none"
        stroke="var(--brand-ink)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M19 18 L29 30 M29 18 L19 30"
        stroke={accent}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The official logo: the Braces mark plus the 100xcoding wordmark. */
export function Logo({
  className,
  markClassName,
  showWordmark = true,
}: {
  className?: string;
  markClassName?: string;
  showWordmark?: boolean;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-2.5 text-white", className)}
      style={{ ["--brand-ink" as string]: "white", ["--brand-accent" as string]: "var(--color-brand)" }}
    >
      <MarkBraces className={cn("size-9 text-zinc-800", markClassName)} />
      {showWordmark ? (
        <span className="text-[1.3em] font-bold tracking-[-0.04em]">
          100<span className="text-brand">x</span>
          <span className="font-medium text-white/60">coding</span>
        </span>
      ) : null}
    </span>
  );
}
