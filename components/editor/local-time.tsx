"use client";

import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

export function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "Monday" within the last week, else "12 Dec". */
function day(iso: string) {
  const at = new Date(iso);
  const daysAgo = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / DAY_MS);
  if (daysAgo <= 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return at.toLocaleDateString(undefined, daysAgo < 7 ? { weekday: "long" } : { day: "numeric", month: "short" });
}

/** A time in the reader's own time zone, which only their browser knows. */
export function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(subscribeNothing, () => when(iso), () => "");
  return <time dateTime={iso}>{text}</time>;
}

export function LocalDay({ iso }: { iso: string }) {
  const text = useSyncExternalStore(subscribeNothing, () => day(iso), () => "");
  return (
    <time dateTime={iso} title={text ? when(iso) : undefined}>
      {text}
    </time>
  );
}
