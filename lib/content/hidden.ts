import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { CONTENT_ROOT, isSlug } from "./root";

/**
 * A chapter's private folders: `hidden/` (the graded tests, *.test.js) and `solution/` (a
 * reference fix used only by `pnpm content:test`). Read on the server only; nothing here is
 * ever sent to the browser, and grading reports only pass/fail per task.
 */
function chapterDir(labSlug: string, chapterSlug: string) {
  if (!isSlug(labSlug) || !isSlug(chapterSlug)) throw new Error("Bad slug");
  return path.join(CONTENT_ROOT, labSlug, chapterSlug);
}

async function readFlat(dir: string, keep: (name: string) => boolean): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isFile() && keep(entry.name)) out[`/${entry.name}`] = await readFile(path.join(dir, entry.name), "utf8");
  }
  return out;
}

/** Hidden test files keyed "/AddToCart.hidden.test.js". */
export function getHiddenTests(labSlug: string, chapterSlug: string) {
  return readFlat(path.join(chapterDir(labSlug, chapterSlug), "hidden"), (name) => name.endsWith(".test.js"));
}

/** The reference fix, keyed like the editable files ("/AddToCart.js"). */
export function getSolution(labSlug: string, chapterSlug: string) {
  return readFlat(path.join(chapterDir(labSlug, chapterSlug), "solution"), () => true);
}
