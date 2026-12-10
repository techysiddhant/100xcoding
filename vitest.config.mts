import path from "node:path";
import { defineConfig } from "vitest/config";

/** Unit tests for app code (`pnpm test`). Case tests run with runner-image/ instead. */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "app/**/*.test.ts"],
  },
});
