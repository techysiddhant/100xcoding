/** Labs, each a short course of chapters. React is open first; the rest are planned and may change (nothing is promised by date). */

export type PlannedTrack = {
  n: string;
  title: string;
  /** Short word for the cover art. */
  cover: string;
  body: string;
  topics: string[];
  from: string;
  to: string;
};

/**
 * The React lab's chapters as the marketing pages show them, in order. The lab is the public
 * sample in content-sample/react-real-bugs (demo and marketing material, not a launch lab).
 * `pnpm content:check` fails if this drifts from it whenever it's in CONTENT_DIR (by default,
 * and in this repo's CI).
 * When it does, also update the prose that names each bug: app/labs/react/page.tsx,
 * lab-cover.tsx and first-lab.tsx.
 */
export const reactChapters = [
  { id: "CART-142", title: "The “Add 2” button only adds one item", tag: "state" },
  { id: "CART-157", title: "A note jumps to the wrong item", tag: "keys" },
  { id: "CART-188", title: "Removing an item doesn’t update the cart", tag: "immutability" },
  { id: "FEED-203", title: "The welcome toast shows up twice", tag: "effects" },
  { id: "SEARCH-311", title: "Search shows results for an old query", tag: "async" },
];

export const reactTrack = {
  n: "01",
  title: "React",
  /** The lab's full name in the app. */
  fullTitle: "React: real implementation bugs",
  /** The lab's folder in content-sample/. */
  labSlug: "react-real-bugs",
  chapters: reactChapters.length,
  href: "/labs/react",
  body: "Five chapters of React bugs from production: stale state, list keys, mutated state, effects and racing requests.",
  topics: ["State & batching", "Keys & lists", "Immutable updates", "Effects & cleanup", "Async races", "Debugging"],
};

export const plannedTracks: PlannedTrack[] = [
  {
    n: "02",
    title: "JavaScript Traps",
    cover: "JS",
    body: "The language quirks behind real outages: async ordering, this, coercion and closures.",
    topics: ["async", "closures", "equality"],
    from: "oklch(0.62 0.15 85)",
    to: "oklch(0.38 0.1 70)",
  },
  {
    n: "03",
    title: "Node.js & APIs",
    cover: "API",
    body: "Backend tickets: leaking connections, unhandled rejections, slow endpoints, bad retries.",
    topics: ["streams", "errors", "timeouts"],
    from: "oklch(0.58 0.15 150)",
    to: "oklch(0.33 0.09 160)",
  },
  {
    n: "04",
    title: "TypeScript in Practice",
    cover: "TS",
    body: "Types that lie, unsafe casts and generics that fight you, fixed the safe way.",
    topics: ["narrowing", "generics", "any"],
    from: "oklch(0.58 0.15 245)",
    to: "oklch(0.33 0.1 255)",
  },
  {
    n: "05",
    title: "Databases & SQL",
    cover: "SQL",
    body: "Missing indexes, N+1 queries, broken migrations and race conditions on write.",
    topics: ["indexes", "joins", "locks"],
    from: "oklch(0.6 0.16 30)",
    to: "oklch(0.35 0.1 25)",
  },
  {
    n: "06",
    title: "System Design",
    cover: "SYS",
    body: "Hands-on design chapters: caching, queues and rate limits you build and then break.",
    topics: ["caching", "queues", "limits"],
    from: "oklch(0.55 0.04 280)",
    to: "oklch(0.3 0.03 280)",
  },
];
