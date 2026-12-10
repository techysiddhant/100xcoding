/**
 * Build the Daytona snapshot that graded submits run in:
 *
 *   pnpm runner:snapshot             # uses DAYTONA_SNAPSHOT from .env
 *   pnpm runner:snapshot my-name-v2
 *
 * It contains a pinned Node image, runner-image/package.json with node_modules installed,
 * and runner-image/vitest.config.mjs, in /home/daytona/runner. Rebuild it under a new name
 * whenever runner-image/ changes, then set DAYTONA_SNAPSHOT to that name before deploying.
 */
import "dotenv/config";
import { Daytona, Image } from "@daytonaio/sdk";

// jsdom 31 needs Node ^22.22.2 or ^24.15.0.
const NODE_IMAGE = "node:24.15.0-bookworm-slim";
const WORKDIR = "/home/daytona/runner";

async function main() {
  const apiKey = process.env.DAYTONA_API_KEY;
  const name = process.argv[2] ?? process.env.DAYTONA_SNAPSHOT;
  if (!apiKey) throw new Error("Set DAYTONA_API_KEY in .env first.");
  if (!name) throw new Error("Pass a snapshot name or set DAYTONA_SNAPSHOT in .env.");

  const image = Image.base(NODE_IMAGE)
    .runCommands(`mkdir -p ${WORKDIR}`)
    .addLocalFile("runner-image/package.json", `${WORKDIR}/package.json`)
    .addLocalFile("runner-image/vitest.config.mjs", `${WORKDIR}/vitest.config.mjs`)
    .workdir(WORKDIR)
    .runCommands(
      // Keep optional dependencies: Vite 8 loads Rolldown's native binding from one.
      "npm install --no-audit --no-fund",
      // Fail the build, not the first Submit, if Vitest can't start in this image.
      `mkdir -p /tmp/smoke && echo 'test("smoke", () => expect(1).toBe(1));' > /tmp/smoke/smoke.test.js && ./node_modules/.bin/vitest run --config ${WORKDIR}/vitest.config.mjs --root /tmp/smoke && rm -rf /tmp/smoke`,
      // Submits upload into case/ and write results.json, whichever user the sandbox runs as.
      `mkdir -p ${WORKDIR}/case && chmod -R a+rwX ${WORKDIR}`,
    );

  const daytona = new Daytona({ apiKey, target: process.env.DAYTONA_TARGET || undefined });
  console.log(`Building snapshot "${name}" from ${NODE_IMAGE}…`);
  const snapshot = await daytona.snapshot.create(
    { name, image, resources: { cpu: 1, memory: 1, disk: 3 } },
    { onLogs: (chunk) => process.stdout.write(chunk) },
  );
  console.log(`\n✓ Snapshot "${snapshot.name}" is ${snapshot.state}. Set DAYTONA_SNAPSHOT=${snapshot.name}.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
