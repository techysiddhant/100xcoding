import type { SandpackFiles, SandpackThemeProp } from "@codesandbox/sandpack-react";
import type { LabRuntime } from "@/lib/content/schema";
import { runtimeFiles } from "@/lib/workspace/node-modules";

/** What the browser sandbox runs: the app's files, plus hidden ones the learner never sees. */
export function sandboxFiles(code: Record<string, string>, tests: Record<string, string>, runtime: LabRuntime): SandpackFiles {
  const hidden = { ...runtimeFiles(runtime), ...tests };
  return {
    ...Object.fromEntries(Object.entries(code).map(([p, src]) => [p, { code: src }])),
    ...Object.fromEntries(Object.entries(hidden).map(([p, src]) => [p, { code: src, readOnly: true, hidden: true }])),
  };
}

export const SANDBOX_SETUP = {
  dependencies: {
    "@testing-library/react": "16.1.0",
    "@testing-library/dom": "10.4.0",
  },
};

/** Only Sandpack's loading and error screens use this; everything else is ours. */
export const SANDBOX_THEME: SandpackThemeProp = {
  colors: {
    surface1: "#101014",
    surface2: "#26262e",
    surface3: "#1b1b21",
    clickable: "#a5a3b0",
    base: "#e6e4ee",
    disabled: "#4a4a57",
    hover: "#f2f1f5",
    accent: "#a98bff",
    error: "#ff8a8a",
    errorSurface: "#24151a",
  },
  font: { body: "var(--font-sans), sans-serif", mono: "var(--font-geist-mono), monospace", size: "13px", lineHeight: "1.6" },
};

/**
 * For Sandpack's layout element, which starts the sandboxes once it's on screen. (Starting them
 * at once gives each frame two clients when React runs effects twice.) We only want that part of it.
 */
export const SANDBOX_ANCHOR = "block! h-full overflow-visible! rounded-none! border-0! bg-transparent!";
