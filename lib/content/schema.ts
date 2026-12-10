import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9-]+$/);

/** `content/<lab>/lab.json`: a lab is a short course made of ordered chapters. */
export const labSchema = z.object({
  slug,
  title: z.string().min(1),
  description: z.string().min(1),
  /** Shown as a tag, e.g. "Intermediate". */
  level: z.string().min(1),
  order: z.number().int(),
});

/** `content/<lab>/<chapter>/chapter.json`: one bug to fix. */
export const chapterSchema = z.object({
  slug,
  /** The ticket id shown in the UI, e.g. "CART-142". */
  ticket: z.string().regex(/^[A-Z]+-\d+$/),
  title: z.string().min(1),
  /** Position in the lab, from 1. Chapters unlock in this order. */
  order: z.number().int().positive(),
  summary: z.string().min(1),
  /** Concepts the chapter teaches, shown as tags. */
  topics: z.array(z.string()).min(1),
  /** Paths (as Sandpack sees them, e.g. "/AddToCart.js") the learner may edit and submit. */
  editableFiles: z.array(z.string().startsWith("/")).min(1),
  /** The file the editor opens first. Defaults to the first editable file. */
  activeFile: z.string().startsWith("/").optional(),
  tasks: z
    .array(z.object({ id: z.string().regex(/^task-\d+$/), title: z.string().min(1) }))
    .min(1),
});

export type Lab = z.infer<typeof labSchema>;
export type ChapterMeta = z.infer<typeof chapterSchema>;

/** A test name maps to a task by its prefix: "task-2: one tap adds two" → "task-2". */
export function taskIdOf(testName: string): string | null {
  return /^(task-\d+):/.exec(testName.trim())?.[1] ?? null;
}
