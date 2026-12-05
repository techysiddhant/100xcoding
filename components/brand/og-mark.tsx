/**
 * The { x } mark with fixed colours, for generated images (Open Graph, app icons).
 * Those render outside the page, so CSS variables from the site aren't available.
 */
export function BracesMark({ size, tile = true }: { size: number; tile?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {tile ? <rect width="48" height="48" rx="12" fill="#1c1c21" /> : null}
      <path
        d="M15 11 C10 11 11 17 11 20 C11 22 9.5 24 8 24 C9.5 24 11 26 11 28 C11 31 10 37 15 37 M33 11 C38 11 37 17 37 20 C37 22 38.5 24 40 24 C38.5 24 37 26 37 28 C37 31 38 37 33 37"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M19 18 L29 30 M29 18 L19 30" stroke="#9d7bff" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}
