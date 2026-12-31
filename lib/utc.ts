/** "2026-12-23 09:41", in UTC like every timestamp we store. For admin pages, which say so next to it. */
export const utc = (at: Date | string) => new Date(at).toISOString().slice(0, 16).replace("T", " ");
