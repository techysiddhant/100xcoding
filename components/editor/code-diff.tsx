import { cssLanguage } from "@codemirror/lang-css";
import { jsxLanguage } from "@codemirror/lang-javascript";
import { highlightCode, tagHighlighter } from "@lezer/highlight";
import { lineDiff } from "@/lib/workspace/line-diff";
import { CODE_COLOURS } from "./code-colours";

type Piece = { text: string; colour?: string };

// The highlighter only hands back class names, so each colour is its own.
const highlighter = tagHighlighter(CODE_COLOURS.map((c) => ({ tag: c.tag, class: c.color })));

/** The file's lines, each cut into coloured pieces. */
function colouredLines(path: string, code: string): Piece[][] {
  const language = path.endsWith(".css") ? cssLanguage : /\.jsx?$/.test(path) ? jsxLanguage : null;
  if (!language) return code.split("\n").map((text) => [{ text }]);
  const lines: Piece[][] = [[]];
  highlightCode(
    code,
    language.parser.parse(code),
    highlighter,
    (text, classes) => lines.at(-1)!.push({ text, colour: classes.split(" ").at(-1) || undefined }),
    () => lines.push([]),
  );
  return lines;
}

const LOOKS = {
  same: { row: "", sign: "", mark: "", label: null },
  old: { row: "bg-[#351a20]", sign: "−", mark: "text-app-coral", label: "Removed: " },
  new: { row: "bg-[#12291f]", sign: "+", mark: "text-app-green", label: "Added: " },
} as const;

/** One file's changes, read-only. Rendered on the server, so it adds nothing to the page's script. */
export function CodeDiff({ path, before, after }: { path: string; before: string; after: string }) {
  const { added, removed, parts } = lineDiff(before, after);
  const old = colouredLines(path, before);
  const now = colouredLines(path, after);
  return (
    <figure className="overflow-hidden rounded-[14px] bg-app-card">
      <figcaption className="flex gap-2.5 border-b border-app-line px-[18px] py-3 font-mono text-[13px]">
        <span className="min-w-0 flex-1 truncate">{path.slice(1)}</span>
        <span className="text-app-green">
          <span className="sr-only">Lines added: </span>+{added}
        </span>
        <span className="text-app-coral">
          <span className="sr-only">Lines removed: </span>−{removed}
        </span>
      </figcaption>
      <div className="py-3 font-mono text-[13.5px] leading-[1.75] text-[#e6e4ee]">
        {parts.map((lines, i) => (
          <div key={i} className={i > 0 ? "mt-3 border-t border-app-line pt-3" : ""}>
            {lines.map((line) => {
              const look = LOOKS[line.kind];
              return (
                <div key={`${line.kind}-${line.number}`} className={`flex ${look.row}`}>
                  <span aria-hidden className="w-11 shrink-0 text-right text-app-faint select-none">
                    {line.number}
                  </span>
                  <span aria-hidden className={`w-6 shrink-0 text-center select-none ${look.mark}`}>
                    {look.sign}
                  </span>
                  <code className="min-w-0 flex-1 pr-4 break-words whitespace-pre-wrap">
                    {look.label ? <span className="sr-only">{look.label}</span> : null}
                    {(line.kind === "old" ? old : now)[line.number - 1].map((piece, p) =>
                      piece.colour ? (
                        <span key={p} style={{ color: piece.colour }}>
                          {piece.text}
                        </span>
                      ) : (
                        piece.text
                      ),
                    )}
                  </code>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </figure>
  );
}
