import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { CONTENT_ROOT, isSlug } from "./root";
import { chapterSchema, labSchema, type ChapterMeta, type Lab } from "./schema";

/**
 * Labs and chapters are folders, not database rows: `<CONTENT_DIR>/<lab>/lab.json` and
 * `<CONTENT_DIR>/<lab>/<chapter>/…` (layout in ./root.ts). This module reads only what the
 * page may show; `hidden/` and `solution/` are read by ./hidden.ts alone.
 *
 * Everything here is static per deploy, so it's cached for the life of the build.
 */
const CONTENT = CONTENT_ROOT;

export type ChapterSummary = ChapterMeta & { labSlug: string };

export type ChapterFiles = {
  meta: ChapterSummary;
  /** The bug report, as MDX source. */
  ticket: string;
  /** Starter code, keyed by Sandpack path ("/App.js"). */
  files: Record<string, string>;
  /** Practice checks, keyed by Sandpack path. Run in the browser, never shown. Never the hidden ones. */
  tests: Record<string, string>;
};

async function readJson(file: string) {
  return JSON.parse(await readFile(file, "utf8")) as unknown;
}

/** Every file under `dir`, as "/relative/path" → contents. */
async function readTree(dir: string, base = dir): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(out, await readTree(full, base));
    else out[`/${path.relative(base, full).split(path.sep).join("/")}`] = await readFile(full, "utf8");
  }
  return out;
}

export async function getLabs(): Promise<Lab[]> {
  "use cache";
  cacheLife("max");
  const dirs = (await readdir(CONTENT, { withFileTypes: true })).filter((d) => d.isDirectory());
  const labs = await Promise.all(dirs.map(async (d) => labSchema.parse(await readJson(path.join(CONTENT, d.name, "lab.json")))));
  return labs.sort((a, b) => a.order - b.order);
}

/** A lab and its chapters, in order. */
export async function getLab(labSlug: string): Promise<{ lab: Lab; chapters: ChapterSummary[] } | null> {
  "use cache";
  cacheLife("max");
  if (!isSlug(labSlug)) return null;
  const dir = path.join(CONTENT, labSlug);
  let lab: Lab;
  try {
    lab = labSchema.parse(await readJson(path.join(dir, "lab.json")));
  } catch {
    return null;
  }
  const chapterDirs = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory());
  const chapters = await Promise.all(
    chapterDirs.map(async (d) => ({ ...chapterSchema.parse(await readJson(path.join(dir, d.name, "chapter.json"))), labSlug })),
  );
  return { lab, chapters: chapters.sort((a, b) => a.order - b.order) };
}

/** Every chapter's route params, so its pages are built ahead of time. */
export async function getChapterParams(): Promise<{ lab: string; chapter: string }[]> {
  const labs = await Promise.all((await getLabs()).map((l) => getLab(l.slug)));
  return labs.flatMap((d) => d?.chapters.map((c) => ({ lab: c.labSlug, chapter: c.slug })) ?? []);
}

export async function getChapter(labSlug: string, chapterSlug: string): Promise<ChapterFiles | null> {
  "use cache";
  cacheLife("max");
  if (!isSlug(labSlug) || !isSlug(chapterSlug)) return null;
  const dir = path.join(CONTENT, labSlug, chapterSlug);
  try {
    const meta = { ...chapterSchema.parse(await readJson(path.join(dir, "chapter.json"))), labSlug };
    const [ticket, files, tests] = await Promise.all([
      readFile(path.join(dir, "ticket.mdx"), "utf8"),
      readTree(path.join(dir, "starter")),
      readTree(path.join(dir, "tests")),
    ]);
    return { meta, ticket, files, tests };
  } catch {
    return null;
  }
}

/** "Why it broke": shown only once the chapter is complete, so it isn't part of getChapter. */
export async function getChapterWhy(labSlug: string, chapterSlug: string): Promise<string | null> {
  "use cache";
  cacheLife("max");
  if (!isSlug(labSlug) || !isSlug(chapterSlug)) return null;
  try {
    return await readFile(path.join(CONTENT, labSlug, chapterSlug, "why.mdx"), "utf8");
  } catch {
    return null;
  }
}
