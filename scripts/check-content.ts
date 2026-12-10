/**
 * `pnpm content:check` — validates every lab and chapter in CONTENT_DIR before it ships:
 * metadata against the schema, required files, editable files present in the
 * starter, a visible and a hidden test for every task, and that nothing private
 * (hidden tests, solutions) sits where the page would read it.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { reactChapters, reactTrack } from "../components/landing/tracks";
import { CONTENT_ROOT, PRIVATE_CHAPTER_DIRS } from "../lib/content/root";
import { chapterSchema, labSchema, taskIdOf } from "../lib/content/schema";

const CONTENT = CONTENT_ROOT;
const shown = path.relative(process.cwd(), CONTENT) || ".";

/** Folders a chapter may have. starter/ and tests/ reach the browser; the rest never do. */
const CHAPTER_DIRS = new Set(["starter", "tests", ...PRIVATE_CHAPTER_DIRS]);

const errors: string[] = [];
const fail = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

const dirs = (p: string) => readdirSync(p).filter((n) => statSync(path.join(p, n)).isDirectory());

function files(dir: string, base = dir): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full, base) : [`/${path.relative(base, full).split(path.sep).join("/")}`];
  });
}

/** Task ids named by `test("task-n: …")` / `it("task-n: …")` calls in the given test files. */
function taskIdsIn(dir: string): Set<string> {
  const ids = new Set<string>();
  for (const f of files(dir)) {
    const src = readFileSync(path.join(dir, f), "utf8");
    for (const m of src.matchAll(/\b(?:test|it)\(\s*["'`]([^"'`]+)["'`]/g)) {
      const id = taskIdOf(m[1]);
      if (id) ids.add(id);
    }
  }
  return ids;
}

function parseJson(file: string, where: string): unknown {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    fail(where, `can't read ${path.basename(file)} (${(e as Error).message})`);
    return null;
  }
}

let chapterCount = 0;
for (const labDir of dirs(CONTENT)) {
  const labPath = path.join(CONTENT, labDir);
  const lab = labSchema.safeParse(parseJson(path.join(labPath, "lab.json"), labDir));
  if (!lab.success) {
    fail(labDir, `lab.json: ${lab.error.message}`);
    continue;
  }
  if (lab.data.slug !== labDir) fail(labDir, `slug "${lab.data.slug}" doesn't match the folder name`);

  const seen = { tickets: new Set<string>(), orders: new Set<number>() };
  const ticketByOrder = new Map<number, string>();
  for (const chapterDir of dirs(labPath)) {
    chapterCount++;
    const where = `${labDir}/${chapterDir}`;
    const chapterPath = path.join(labPath, chapterDir);
    const parsed = chapterSchema.safeParse(parseJson(path.join(chapterPath, "chapter.json"), where));
    if (!parsed.success) {
      fail(where, `chapter.json: ${parsed.error.message}`);
      continue;
    }
    const meta = parsed.data;
    if (meta.slug !== chapterDir) fail(where, `slug "${meta.slug}" doesn't match the folder name`);
    if (seen.tickets.has(meta.ticket)) fail(where, `ticket ${meta.ticket} is used twice in this lab`);
    if (seen.orders.has(meta.order)) fail(where, `order ${meta.order} is used twice in this lab`);
    seen.tickets.add(meta.ticket);
    seen.orders.add(meta.order);
    ticketByOrder.set(meta.order, meta.ticket);

    for (const f of ["ticket.mdx", "why.mdx"]) if (!existsSync(path.join(chapterPath, f))) fail(where, `missing ${f}`);

    const starter = new Set(files(path.join(chapterPath, "starter")));
    if (!starter.has("/App.js")) fail(where, "starter/App.js is missing (Sandpack's entry)");
    for (const f of meta.editableFiles) if (!starter.has(f)) fail(where, `editable file ${f} isn't in starter/`);
    if (meta.activeFile && !starter.has(meta.activeFile)) fail(where, `activeFile ${meta.activeFile} isn't in starter/`);

    // Private files must stay out of what the page reads (starter/ and tests/ are sent to the browser).
    for (const d of dirs(chapterPath)) if (!CHAPTER_DIRS.has(d)) fail(where, `unexpected folder ${d}/ (allowed: ${[...CHAPTER_DIRS].join(", ")})`);
    for (const f of [...files(path.join(chapterPath, "starter")), ...files(path.join(chapterPath, "tests"))]) {
      if (/\.hidden\./.test(f) || /\/(hidden|solution)\//.test(f)) fail(where, `${f.slice(1)} looks private but sits in a folder the browser gets`);
    }

    const visibleDir = path.join(chapterPath, "tests");
    const hiddenDir = path.join(chapterPath, "hidden");
    if (files(visibleDir).length === 0) fail(where, "no visible tests in tests/");
    if (!files(hiddenDir).some((f) => /^\/[^/]+\.test\.js$/.test(f))) fail(where, "no hidden tests in hidden/");
    for (const f of files(visibleDir)) if (starter.has(f)) fail(where, `tests/${f.slice(1)} would overwrite a starter file`);

    const solution = new Set(files(path.join(chapterPath, "solution")));
    for (const f of meta.editableFiles) {
      if (!solution.has(f)) fail(where, `solution${f} is missing (the reference fix)`);
    }

    const visible = taskIdsIn(visibleDir);
    const hidden = taskIdsIn(hiddenDir);
    const taskIds = new Set(meta.tasks.map((t) => t.id));
    if (taskIds.size !== meta.tasks.length) fail(where, "task ids are not unique");
    for (const id of taskIds) if (!hidden.has(id)) fail(where, `${id} has no hidden test`);
    for (const id of [...visible, ...hidden]) if (!taskIds.has(id)) fail(where, `a test names ${id}, which isn't in chapter.json`);
    if (visible.size === 0) fail(where, "no visible test is named after a task");
  }
  // Chapters unlock in order, so their numbers must run 1, 2, 3… with no gaps.
  const orders = [...seen.orders].sort((a, b) => a - b);
  if (orders.some((o, i) => o !== i + 1)) fail(labDir, `chapter orders must be 1 to ${orders.length}, got ${orders.join(", ")}`);

  // The marketing pages list this lab's chapters by hand; keep them in step. Runs wherever
  // the lab is in CONTENT_DIR: it's the public sample, so by default and in CI.
  if (labDir === reactTrack.labSlug) {
    const tickets = orders.map((o) => ticketByOrder.get(o));
    const shown = reactChapters.map((c) => c.id);
    if (tickets.join(",") !== shown.join(",")) {
      fail(labDir, `the marketing list (reactChapters in components/landing/tracks.ts) shows ${shown.join(", ")}, but the chapters are ${tickets.join(", ")}`);
    }
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s) in ${shown}/:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`✓ ${shown}/ is valid: ${chapterCount} chapter(s).`);
