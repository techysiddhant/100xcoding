import type { ChapterSummary } from "./content";
import type { Lab } from "./content/schema";
import type { ChapterProgress } from "./course";

/** What the learner sees of a lab: its tickets, and how far they are. Null progress: signed out. */
export type LabQueue = {
  lab: Lab;
  chapters: ChapterSummary[];
  progress: { chapters: Map<string, ChapterProgress>; next: string | null; complete: boolean } | null;
};

/** The ticket to work on: the first open one, or the lab's first for someone signed out. Null once the lab is complete. */
export function nextTicket({ chapters, progress }: LabQueue): ChapterSummary | null {
  if (!progress) return chapters[0] ?? null;
  return chapters.find((c) => c.slug === progress.next) ?? null;
}

export function hasStarted({ progress }: LabQueue): boolean {
  return [...(progress?.chapters.values() ?? [])].some((c) => c.used > 0 || c.running);
}

/**
 * The lab to put in front of the learner: the one they submitted to last, if it isn't finished,
 * else one they've started, else the first with something to do. Null when every lab is complete.
 */
export function currentLab(labs: LabQueue[], lastLabSlug: string | undefined): LabQueue | null {
  const todo = labs.filter((l) => nextTicket(l));
  return todo.find((l) => l.lab.slug === lastLabSlug) ?? todo.find(hasStarted) ?? todo[0] ?? null;
}

/** Topics from every solved ticket, then the ones the given lab still has to offer. */
export function topicsPractised(labs: LabQueue[], current: LabQueue | null): { topic: string; practised: boolean }[] {
  const solved = labs.flatMap((l) => l.chapters.filter((c) => l.progress?.chapters.get(c.slug)?.solved).flatMap((c) => c.topics));
  const practised = new Set(solved);
  const ahead = new Set((current?.chapters.flatMap((c) => c.topics) ?? []).filter((t) => !practised.has(t)));
  return [...[...practised].map((topic) => ({ topic, practised: true })), ...[...ahead].map((topic) => ({ topic, practised: false }))];
}

export type Poster = { title: string; colour: string; art: string };

/** A lab's cover. Labs without their own get one from their name and runtime. */
export function posterOf({ poster, title, runtime }: Lab): Poster {
  const plain = { react: { colour: "#5B2FC4", art: "atom" }, node: { colour: "#0F5F47", art: "servers" } }[runtime];
  return poster ?? { ...plain, title: title.split(":")[0].slice(0, 24).trim() };
}
