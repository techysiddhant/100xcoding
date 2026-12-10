/**
 * `pnpm content:pull`: download the launch labs from the private content repo into .content/
 * (plans/08-private-content-repo.md). Runs in the production build, before `next build`:
 *
 *   CONTENT_REPO=owner/100xcoding-labs CONTENT_TOKEN=github_pat_… pnpm content:pull
 *
 * - CONTENT_REPO   owner/name of the private repo (required)
 * - CONTENT_TOKEN  fine-grained token: that repo only, Contents read-only (required)
 * - CONTENT_REF    branch, tag or commit to ship (default: main)
 *
 * It resolves the ref to a commit, downloads that commit's tarball (no git or SSH needed),
 * keeps only labs/, and writes .content/VERSION ({ sha, ref, pulledAt }). Point
 * CONTENT_DIR at .content to serve it. Any failure exits non-zero, so the build fails and the
 * live site keeps its last good deploy.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve(".content");

class PullError extends Error {}
/** Throws, so `finally` still cleans up; the handler at the bottom exits non-zero. */
function fail(message) {
  throw new PullError(message);
}

async function main() {
  const repo = process.env.CONTENT_REPO;
  const token = process.env.CONTENT_TOKEN;
  const ref = process.env.CONTENT_REF || "main";
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo))
    fail("set CONTENT_REPO to owner/name of the content repo.");
  if (!token)
    fail(
      "set CONTENT_TOKEN (fine-grained, the content repo only, Contents: read-only).",
    );

  const api = (p) => `https://api.github.com/repos/${repo}${p}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "content-pull",
  };

  // Never print the token: GitHub's error bodies don't contain it, but keep messages to status text.
  async function get(url, accept) {
    const res = await fetch(url, {
      headers: { ...headers, Accept: accept },
      redirect: "follow",
    });
    if (!res.ok) {
      const hint =
        res.status === 404
          ? " (wrong CONTENT_REPO or CONTENT_REF, or the token can't see the repo)"
          : res.status === 401
            ? " (CONTENT_TOKEN is invalid or expired)"
            : "";
      fail(
        `GitHub answered ${res.status} ${res.statusText} for ${url.replace(/\?.*/, "")}${hint}`,
      );
    }
    return res;
  }

  // 1. The commit the ref points at, so VERSION names exactly what shipped.
  const sha = (
    await (
      await get(
        api(`/commits/${encodeURIComponent(ref)}`),
        "application/vnd.github.sha",
      )
    ).text()
  ).trim();
  if (!/^[0-9a-f]{40}$/.test(sha)) fail(`couldn't resolve ${ref} to a commit.`);

  // 2. That commit's tarball, unpacked in a temp folder (its top folder is "<owner>-<repo>-<sha>").
  // Inside the project, not the OS temp folder: the final rename can't cross filesystems.
  const tmp = await mkdtemp(path.resolve(".content-tmp-"));
  try {
    const tarball = path.join(tmp, "content.tar.gz");
    const res = await get(
      api(`/tarball/${sha}`),
      "application/vnd.github+json",
    );
    await writeFile(tarball, Buffer.from(await res.arrayBuffer()));
    const unpacked = path.join(tmp, "src");
    await mkdir(unpacked);
    execFileSync(
      "tar",
      ["-xzf", tarball, "-C", unpacked, "--strip-components=1"],
      { stdio: "inherit" },
    );

    const labs = path.join(unpacked, "labs");
    if (!existsSync(labs))
      fail(`${repo}@${sha.slice(0, 7)} has no labs/ folder.`);

    // 3. Swap it in: .content/ is exactly labs/ plus VERSION.
    await rm(OUT, { recursive: true, force: true });
    await rename(labs, OUT);
    await writeFile(
      path.join(OUT, "VERSION"),
      JSON.stringify(
        { sha, ref, pulledAt: new Date().toISOString() },
        null,
        2,
      ) + "\n",
    );
    console.log(
      `✓ content:pull: ${repo}@${sha.slice(0, 7)} (${ref}) → ${path.relative(process.cwd(), OUT)}/`,
    );
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(
    `✗ content:pull: ${err instanceof PullError ? err.message : err}`,
  );
  process.exit(1);
});
