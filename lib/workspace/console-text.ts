const MAX_DEPTH = 3;
const MAX_ITEMS = 50;
const MAX_LENGTH = 4000;
/** The sandbox can't send `undefined` and friends as they are, so it marks them with a string. */
const MARKED = /^\[\[(undefined|NaN|-?Infinity)\]\]$/;

/** One `console.log` argument as text, the way a browser console shows it. */
export function formatLogValue(value: unknown): string {
  // A top-level string prints without quotes.
  const text = typeof value === "string" && !MARKED.test(value) ? value : format(value, 0, new Set());
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}

function format(value: unknown, depth: number, seen: Set<object>): string {
  if (typeof value === "string") {
    const marked = MARKED.exec(value);
    return marked ? marked[1] : JSON.stringify(value);
  }
  if (typeof value === "function") return `ƒ ${value.name || "anonymous"}()`;
  if (typeof value !== "object" || value === null) return typeof value === "bigint" ? `${value}n` : String(value);
  if (value instanceof Error) return String(value);
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  if (value instanceof RegExp) return String(value);

  const special = value as Record<string, unknown>;
  if ("@t" in special) return special["@t"] === "[[undefined]]" ? "undefined" : `ƒ ${readName(special.data)}`;
  if (seen.has(value)) return "[Circular]";
  if (depth >= MAX_DEPTH) return Array.isArray(value) ? "[…]" : "{…}";

  seen.add(value);
  try {
    const list = value instanceof Map ? [...value] : value instanceof Set ? [...value] : Array.isArray(value) ? value : null;
    if (list) {
      const items = list.slice(0, MAX_ITEMS).map((v) => format(v, depth + 1, seen));
      if (list.length > MAX_ITEMS) items.push(`… ${list.length - MAX_ITEMS} more`);
      const kind = value instanceof Map ? "Map " : value instanceof Set ? "Set " : "";
      return `${kind}[${items.join(", ")}]`;
    }
    const entries = Object.entries(value).filter(([k]) => k !== "constructor" && k !== "__proto__");
    if (entries.length === 0) return "{}";
    const items = entries.slice(0, MAX_ITEMS).map(([k, v]) => `${k}: ${format(v, depth + 1, seen)}`);
    if (entries.length > MAX_ITEMS) items.push("…");
    return `{ ${items.join(", ")} }`;
  } finally {
    seen.delete(value);
  }
}

const readName = (data: unknown) =>
  data && typeof data === "object" && "name" in data && typeof data.name === "string" && data.name ? `${data.name}()` : "anonymous()";
