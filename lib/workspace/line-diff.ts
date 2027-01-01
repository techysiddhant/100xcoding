export type DiffLine = { kind: "same" | "old" | "new"; /** Its line number, from 1, in the file it's from. */ number: number };
export type FileDiff = { added: number; removed: number; /** Changed parts with a little context; unchanged code between them is left out. */ parts: DiffLine[][] };

/** Past this many line pairs, comparing gets slow; the whole changed block is shown as replaced. */
const MAX_PAIRS = 4_000_000;

/** What changed between two versions of a file, line by line. */
export function lineDiff(before: string, after: string, context = 2): FileDiff {
  const a = before.split("\n");
  const b = after.split("\n");
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;

  const lines: DiffLine[] = [];
  for (let i = 0; i < start; i++) lines.push({ kind: "same", number: i + 1 });
  lines.push(...changedLines(a.slice(start, a.length - end), b.slice(start, b.length - end), start));
  for (let i = end; i > 0; i--) lines.push({ kind: "same", number: b.length - i + 1 });

  const parts: DiffLine[][] = [];
  let shownTo = -1; // the last line already in a part
  lines.forEach((line, i) => {
    if (line.kind === "same") return;
    const from = Math.max(shownTo + 1, i - context);
    // Next to the previous part: carry on with it.
    if (parts.length === 0 || from > shownTo + 1) parts.push([]);
    const to = Math.min(lines.length - 1, i + context);
    parts.at(-1)!.push(...lines.slice(from, to + 1));
    shownTo = Math.max(shownTo, to);
  });
  return { added: lines.filter((l) => l.kind === "new").length, removed: lines.filter((l) => l.kind === "old").length, parts };
}

/** Longest common subsequence: keeps as many lines as possible, removed ones before added ones. */
function changedLines(a: string[], b: string[], offset: number): DiffLine[] {
  const old = (i: number): DiffLine => ({ kind: "old", number: offset + i + 1 });
  const added = (j: number): DiffLine => ({ kind: "new", number: offset + j + 1 });
  if (a.length * b.length > MAX_PAIRS) return [...a.map((_, i) => old(i)), ...b.map((_, j) => added(j))];

  const width = b.length + 1;
  const common = new Uint32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i * width + j] = a[i] === b[j] ? common[(i + 1) * width + j + 1] + 1 : Math.max(common[(i + 1) * width + j], common[i * width + j + 1]);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      out.push({ kind: "same", number: offset + j + 1 });
      i++;
      j++;
    } else if (i < a.length && (j === b.length || common[(i + 1) * width + j] >= common[i * width + j + 1])) out.push(old(i++));
    else out.push(added(j++));
  }
  return out;
}
