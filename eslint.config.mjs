import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Learner code for the labs: starters are buggy on purpose and run in Sandpack/Vitest,
    // not in the app. `pnpm content:check` and `pnpm content:test` cover them instead.
    "content/**",
    "content-sample/**",
    ".content/**",
  ]),
]);

export default eslintConfig;
