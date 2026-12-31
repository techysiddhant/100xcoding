"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { unifiedMergeView } from "@codemirror/merge";
import { highlightSelectionMatches, search, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { textChange } from "@/lib/workspace/text-change";
import { CODE_COLOURS } from "./code-colours";

export type EditorHandle = {
  /** Replace a file's code from outside (reset, format, open a submit). Undo brings the old code back. */
  replace: (path: string, code: string) => void;
};

export type Cursor = { line: number; column: number };

type Props = {
  ref?: Ref<EditorHandle>;
  /** Every file's code when the editor opens. After that the editor holds the code and reports changes. */
  initialFiles: Record<string, string>;
  editable: string[];
  path: string;
  wrap: boolean;
  vim: boolean;
  fontSize: number;
  /** Show what changed against this code; null shows the plain editor. */
  compareWith: string | null;
  onChange: (path: string, code: string) => void;
  onCursor: (cursor: Cursor) => void;
  onVimMode: (mode: string) => void;
};

const vimSlot = new Compartment();
const wrapSlot = new Compartment();
const compareSlot = new Compartment();

/**
 * CodeMirror, mounted directly rather than through Sandpack's editor: that one can't take an
 * extension away once added (Vim keys, the comparison), claims Escape for itself, and forgets
 * undo history when you switch files. Each file here keeps its own state.
 */
export function CodeEditor({ ref, initialFiles, editable, path, wrap, vim, fontSize, compareWith, onChange, onCursor, onVimMode }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef(new Map<string, EditorState>());
  const shown = useRef(path);
  const files = useRef(initialFiles);
  const handlers = useRef({ onChange, onCursor, onVimMode });

  useEffect(() => {
    handlers.current = { onChange, onCursor, onVimMode };
  });

  function stateFor(file: string): EditorState {
    const kept = states.current.get(file);
    if (kept) return kept;
    const state = EditorState.create({
      doc: files.current[file] ?? "",
      extensions: extensionsFor(file, !editable.includes(file), (update) => {
        if (update.docChanged) handlers.current.onChange(file, update.state.doc.toString());
        if (update.docChanged || update.selectionSet) handlers.current.onCursor(cursorOf(update.state));
      }),
    });
    states.current.set(file, state);
    return state;
  }

  useEffect(() => {
    const kept = states.current;
    const created = new EditorView({ state: stateFor(shown.current), parent: host.current! });
    view.current = created;
    return () => {
      kept.set(shown.current, created.state);
      created.destroy();
      view.current = null;
    };
    // The view is made once; the effect below keeps it in step with the props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    if (shown.current !== path) {
      states.current.set(shown.current, v.state);
      shown.current = path;
      v.setState(stateFor(path));
      v.contentDOM.setAttribute("aria-label", `Code editor, ${path.slice(1)}`);
    }
    handlers.current.onCursor(cursorOf(v.state));

    // A comparison keeps the code it was started with, so take the old one out first.
    v.dispatch({ effects: compareSlot.reconfigure([]) });
    v.dispatch({
      effects: [
        wrapSlot.reconfigure(wrap ? EditorView.lineWrapping : []),
        compareSlot.reconfigure(
          compareWith === null ? [] : unifiedMergeView({ original: compareWith, mergeControls: false, gutter: true, highlightChanges: true }),
        ),
      ],
    });

    let stale = false;
    if (!vim) {
      v.dispatch({ effects: vimSlot.reconfigure([]) });
    } else {
      // Only people who turn Vim keys on download them.
      void import("@replit/codemirror-vim").then(({ vim: vimKeys, getCM }) => {
        if (stale || view.current !== v) return;
        v.dispatch({ effects: vimSlot.reconfigure(vimKeys()) });
        handlers.current.onVimMode("normal");
        getCM(v)?.on("vim-mode-change", (e: { mode: string }) => handlers.current.onVimMode(e.mode));
      });
    }
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, wrap, vim, compareWith]);

  // The size comes from a CSS variable; CodeMirror needs telling that its lines changed height.
  useEffect(() => view.current?.requestMeasure(), [fontSize]);

  useImperativeHandle(ref, () => ({
    replace(file, code) {
      const v = view.current;
      const current = file === shown.current && v ? v.state : stateFor(file);
      const changes = textChange(current.doc.toString(), code);
      if (!changes) return;
      if (file === shown.current && v) {
        v.dispatch({ changes, userEvent: "input.replace" });
      } else {
        states.current.set(file, current.update({ changes, userEvent: "input.replace" }).state);
        handlers.current.onChange(file, code);
      }
    },
  }));

  return <div ref={host} className="h-full min-h-0" style={{ ["--code-size" as string]: `${fontSize}px` }} />;
}

function cursorOf(state: EditorState): Cursor {
  const head = state.selection.main.head;
  const line = state.doc.lineAt(head);
  return { line: line.number, column: head - line.from + 1 };
}

function extensionsFor(file: string, readOnly: boolean, onUpdate: Parameters<typeof EditorView.updateListener.of>[0]): Extension[] {
  return [
    // First, so Vim keys win over the ones below.
    vimSlot.of([]),
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    search({ top: true }),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, indentWithTab]),
    /\.css$/.test(file) ? css() : /\.jsx?$/.test(file) ? javascript({ jsx: true }) : [],
    syntaxHighlighting(highlight),
    theme,
    wrapSlot.of([]),
    compareSlot.of([]),
    EditorState.readOnly.of(readOnly),
    EditorView.contentAttributes.of({ "aria-label": `Code editor, ${file.slice(1)}`, "data-gramm": "false" }),
    EditorView.updateListener.of(onUpdate),
  ];
}

const highlight = HighlightStyle.define(CODE_COLOURS);

const theme = EditorView.theme(
  {
    "&": { height: "100%", backgroundColor: "transparent", color: "#e6e4ee", fontSize: "var(--code-size, 14px)" },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": { fontFamily: "var(--font-geist-mono), monospace", lineHeight: "1.7", overflow: "auto" },
    ".cm-content": { padding: "14px 0", caretColor: "#c9b6ff" },
    ".cm-line": { padding: "0 16px 0 8px" },
    ".cm-cursor": { borderLeftColor: "#c9b6ff", borderLeftWidth: "2px" },
    ".cm-gutters": { backgroundColor: "#101014", color: "#85838f", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { minWidth: "44px", padding: "0 8px 0 0" },
    ".cm-activeLine": { backgroundColor: "#ffffff08" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#f2f1f5" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#a98bff40" },
    ".cm-selectionMatch": { backgroundColor: "#a98bff26" },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": { backgroundColor: "#a98bff33", outline: "1px solid #a98bff66" },
    ".cm-searchMatch": { backgroundColor: "#ffd84d40", outline: "1px solid #ffd84d66" },
    ".cm-searchMatch-selected": { backgroundColor: "#ffd84d80" },
    // Find and replace, and Vim's command line.
    ".cm-panels": { backgroundColor: "#19191f", color: "#f2f1f5", fontFamily: "var(--font-sans), sans-serif" },
    ".cm-panels-top": { borderBottom: "1px solid #26262e" },
    ".cm-panels-bottom": { borderTop: "1px solid #26262e" },
    ".cm-panel.cm-search": { padding: "8px 32px 8px 10px", fontSize: "13px" },
    ".cm-panel.cm-search label": { fontSize: "12px", color: "#c6c4d0" },
    ".cm-panel.cm-search [name=close]": { color: "#c6c4d0", width: "28px", height: "28px", fontSize: "18px" },
    ".cm-textfield": { backgroundColor: "#101014", border: "1px solid #3a3a45", borderRadius: "6px", padding: "4px 8px", fontSize: "13px" },
    ".cm-button": { backgroundImage: "none", backgroundColor: "#26262e", border: "1px solid #3a3a45", borderRadius: "6px", padding: "3px 10px" },
    ".cm-textfield:focus-visible, .cm-button:focus-visible, .cm-panel button:focus-visible": { outline: "2px solid #c9b6ff", outlineOffset: "1px" },
    ".cm-vim-panel": { padding: "4px 12px", fontFamily: "var(--font-geist-mono), monospace", fontSize: "13px" },
    ".cm-vim-panel input": { color: "#f2f1f5" },
    "&.cm-focused .cm-fat-cursor": { background: "#c9b6ff", color: "#140b2a !important" },
    // The comparison: a sign in the gutter as well as a colour.
    ".cm-changeGutter": { width: "18px", paddingLeft: "0" },
    ".cm-deletedChunk": { backgroundColor: "#ff8a8a1f", paddingLeft: "8px" },
    ".cm-deletedChunk .cm-deletedText": { background: "#ff8a8a40" },
    ".cm-deletedLine, .cm-deletedLine del": { textDecoration: "none" },
    "&.cm-merge-b .cm-changedLine, .cm-inlineChangedLine": { backgroundColor: "#6fddaa1a" },
    "&.cm-merge-b .cm-changedText": { background: "#6fddaa38" },
    ".cm-changedLineGutter, .cm-deletedLineGutter": { background: "none !important", textAlign: "center" },
    ".cm-changedLineGutter::before": { content: '"+"', color: "#6fddaa" },
    ".cm-deletedLineGutter::before": { content: '"−"', color: "#ff8a8a" },
  },
  { dark: true },
);
