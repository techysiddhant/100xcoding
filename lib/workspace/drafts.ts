import type { ChapterSummary } from "../content";
import type { Attempt } from "../submissions";
import { parseObject } from "./settings";

/** Labs that were renamed: new slug → old slug, so drafts saved under the old name still load. */
const RENAMED_LABS: Record<string, string> = { "react-real-bugs": "react" };

export const draftKey = (userId: string, labSlug: string, chapterSlug: string) => `100x:draft:${userId}:${labSlug}:${chapterSlug}`;

/** Move drafts saved under a lab's old slug to its new key (once; the new key wins if both exist). */
function adoptRenamedDrafts(userId: string, labSlug: string, chapterSlug: string) {
  const old = RENAMED_LABS[labSlug];
  if (!old) return;
  try {
    const oldKey = draftKey(userId, old, chapterSlug);
    const saved = window.localStorage.getItem(oldKey);
    if (saved === null) return;
    const newKey = draftKey(userId, labSlug, chapterSlug);
    if (window.localStorage.getItem(newKey) === null) window.localStorage.setItem(newKey, saved);
    window.localStorage.removeItem(oldKey);
  } catch {
    // Storage can be unavailable (private mode, quota): the drafts just don't carry over.
  }
}

/** The editable files in a saved draft; anything else in it is ignored. */
export function parseDraft(raw: string | null, editable: string[]): Record<string, string> {
  const saved = parseObject(raw);
  return Object.fromEntries(editable.flatMap((p) => (typeof saved[p] === "string" ? [[p, saved[p]]] : [])));
}

/** What the editor opens with: this browser's draft, else the latest graded submit, else the starter. */
export function openingCode(userId: string, meta: ChapterSummary, files: Record<string, string>, attempts: Attempt[]): Record<string, string> {
  adoptRenamedDrafts(userId, meta.labSlug, meta.slug);
  const latest = attempts.find((a) => a.status === "done");
  const submitted = latest?.status === "done" ? latest.files : {};
  const draft = parseDraft(readStored(draftKey(userId, meta.labSlug, meta.slug)), meta.editableFiles);
  return Object.fromEntries(Object.entries(files).map(([p, code]) => [p, meta.editableFiles.includes(p) ? (draft[p] ?? submitted[p] ?? code) : code]));
}

export function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** False when the browser won't store it (private mode, full storage). */
export function store(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
