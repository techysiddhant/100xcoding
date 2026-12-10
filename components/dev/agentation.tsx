"use client";

import dynamic from "next/dynamic";

/**
 * Agentation's feedback toolbar (click elements, add notes, copy them for a coding agent).
 * Development only: in production the import is dropped, so it never ships.
 */
const Toolbar =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("agentation").then((m) => m.Agentation), { ssr: false })
    : () => null;

export function DevAgentation() {
  return <Toolbar />;
}
