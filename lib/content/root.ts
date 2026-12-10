import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Where labs live: `<CONTENT_DIR>/<lab>/<chapter>/…` (see plans/08-private-content-repo.md).
 * Relative paths are resolved from the project folder. Set CONTENT_DIR to a checkout of the
 * private content repo (e.g. `../100xcoding-labs/labs`). Unset, it's `./content` if that
 * folder exists (a local copy of the launch labs, git-ignored), otherwise the public sample
 * lab in `./content-sample` (the React lab: demo and marketing material, never served in production).
 *
 * Each chapter folder holds:
 *   chapter.json, ticket.mdx, why.mdx, starter/, tests/   ← lib/content/index.ts (tests/ are practice checks)
 *   hidden/, solution/                                    ← lib/content/hidden.ts only: never sent to the browser
 *
 * No server-only import: the content scripts (tsx) use it too.
 */
function contentRoot(): string {
  // path.resolve with one argument is relative to the working folder too. Not joined to
  // process.cwd() on purpose: that makes the bundler trace the whole project for it.
  if (process.env.CONTENT_DIR) return path.resolve(process.env.CONTENT_DIR);
  const local = path.resolve(process.cwd(), "content");
  return existsSync(local) ? local : path.resolve(process.cwd(), SAMPLE_DIR);
}

/** The public sample lab that ships with this repo. */
export const SAMPLE_DIR = "content-sample";

export const CONTENT_ROOT = contentRoot();

/** Serving the public sample lab (development only; production refuses to start with it). */
export const IS_SAMPLE = CONTENT_ROOT === path.resolve(process.cwd(), SAMPLE_DIR);

/** Folders inside a chapter that only the grader and `content:test` may read. */
export const PRIVATE_CHAPTER_DIRS = ["hidden", "solution"] as const;

export function isSlug(s: string): boolean {
  return /^[a-z0-9-]+$/.test(s);
}
