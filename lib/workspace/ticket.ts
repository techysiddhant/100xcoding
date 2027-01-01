/** Who filed the ticket, from its first line: `**Arjun, support · 11:02 am**`. */
export type Reporter = { name: string; role: string | null; time: string | null; urgent: boolean; initials: string };

/**
 * Splits a ticket's MDX into the parts the page lays out: who reported it, the report,
 * and the "Your task" steps, which go below the task list. A ticket written another way
 * still works: whatever isn't found is left in the report.
 */
export function splitTicket(source: string): { reporter: Reporter | null; report: string; steps: string | null } {
  const text = source.replace(/\r\n/g, "\n").trimStart();
  const byline = /^\*\*([^*\n]+)\*\*[ \t]*(?:\n|$)/.exec(text);
  const reporter = byline ? parseReporter(byline[1]) : null;
  const body = reporter && byline ? text.slice(byline[0].length) : text;
  const heading = /^## Your task[ \t]*$/m.exec(body);
  if (!heading) return { reporter, report: body.trim(), steps: null };
  return {
    reporter,
    report: body.slice(0, heading.index).trim(),
    steps: body.slice(heading.index + heading[0].length).trim() || null,
  };
}

function parseReporter(line: string): Reporter | null {
  const [who, ...rest] = line.split("·").map((s) => s.trim());
  if (!who || rest.length === 0) return null;
  const [name, ...role] = who.split(",").map((s) => s.trim());
  if (!name) return null;
  const urgent = rest.some((s) => s.toLowerCase() === "urgent");
  return {
    name,
    role: role.join(", ") || null,
    time: rest.filter((s) => s.toLowerCase() !== "urgent").join(" · ") || null,
    urgent,
    initials: (name.includes(" ") ? name.split(/\s+/).map((p) => p[0]).join("") : name).slice(0, 2).toUpperCase(),
  };
}
