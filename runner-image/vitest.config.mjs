import path from "node:path";
import { transformWithOxc } from "vite";
import { defineConfig } from "vitest/config";

/**
 * Learner files are plain .js with JSX and no React import, as in the Sandpack editor.
 * Vite only parses JSX in .jsx/.tsx files, so compile our own .js files as JSX first.
 */
let root = process.cwd();
const jsxInJs = {
  name: "jsx-in-js",
  enforce: "pre",
  configResolved(config) {
    root = config.root;
  },
  async transform(code, id) {
    const rel = path.relative(root, id.split("?")[0]);
    if (!rel.endsWith(".js") || rel.startsWith("..") || rel.split(path.sep).includes("node_modules")) return null;
    const out = await transformWithOxc(code, id, { lang: "jsx", jsx: { runtime: "automatic" } });
    return { code: out.code, map: out.map };
  },
};

export default defineConfig({
  plugins: [jsxInJs],
  test: {
    environment: "jsdom",
    // Tests call test/expect without importing them, as in Jest and Sandpack.
    globals: true,
    include: ["**/*.test.js"],
    exclude: ["**/node_modules/**"],
    css: false,
    testTimeout: 5000,
    watch: false,
  },
});
