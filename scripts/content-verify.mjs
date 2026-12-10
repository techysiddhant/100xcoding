/**
 * `pnpm content:verify`: refuse to start production without the real labs
 * (plans/08-private-content-repo.md). Railway runs it before `next start`:
 *
 * - CONTENT_DIR must be set (to .content, where `pnpm content:pull` put the launch labs), and
 *   never to the public sample lab (content-sample/), which production must not serve.
 * - <CONTENT_DIR>/VERSION must exist (written by content:pull), and at least one lab with it.
 *
 * Exits non-zero otherwise, so the new deployment never goes live (with the healthcheck in
 * railway.json, the previous one keeps serving).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

function fail(message) {
  console.error(`✗ content:verify: ${message}`);
  process.exit(1);
}

const dir = process.env.CONTENT_DIR;
if (!dir) fail("CONTENT_DIR isn't set. In production it must point at the pulled labs (.content).");
const root = path.resolve(dir);
if (root === path.resolve("content-sample") || root.startsWith(path.resolve("content-sample") + path.sep)) {
  fail("CONTENT_DIR points at the public sample lab, which production must never serve.");
}
if (!existsSync(root)) fail(`${dir} doesn't exist. Did the build run \`pnpm content:pull\`?`);

let version;
try {
  version = JSON.parse(readFileSync(path.join(root, "VERSION"), "utf8"));
} catch {
  fail(`${dir}/VERSION is missing or unreadable. Content must come from \`pnpm content:pull\`.`);
}
if (!/^[0-9a-f]{40}$/.test(version?.sha ?? "")) fail(`${dir}/VERSION has no commit sha.`);

const labs = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory());
if (labs.length === 0) fail(`${dir} has no labs.`);

console.log(`✓ content:verify: ${labs.length} lab(s) from ${version.sha.slice(0, 7)} (${version.ref ?? "?"}, pulled ${version.pulledAt ?? "?"})`);
