import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CONTENT_ROOT, IS_SAMPLE } from "./root";

export type ContentVersion =
  /** Pulled from the private content repo by `pnpm content:pull` (production). */
  | { source: "pulled"; sha: string; ref: string; pulledAt: Date | null }
  /** A local folder: the public sample lab, or a checkout of the content repo. */
  | { source: "local"; dir: string; sample: boolean };

/** Which labs this server is serving, for the admin page. */
export async function getContentVersion(): Promise<ContentVersion> {
  try {
    const v = JSON.parse(await readFile(path.join(CONTENT_ROOT, "VERSION"), "utf8")) as { sha?: unknown; ref?: unknown; pulledAt?: unknown };
    if (typeof v.sha === "string" && /^[0-9a-f]{40}$/.test(v.sha)) {
      const pulledAt = typeof v.pulledAt === "string" ? new Date(v.pulledAt) : null;
      return { source: "pulled", sha: v.sha, ref: typeof v.ref === "string" ? v.ref : "?", pulledAt: pulledAt && !Number.isNaN(+pulledAt) ? pulledAt : null };
    }
  } catch {
    // No VERSION: not pulled.
  }
  const dir = path.relative(process.cwd(), CONTENT_ROOT) || ".";
  return { source: "local", dir, sample: IS_SAMPLE };
}
