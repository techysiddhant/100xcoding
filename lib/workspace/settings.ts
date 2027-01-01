/** The learner's editor settings, saved in their browser. */
export type EditorSettings = {
  fontSize: number;
  wrap: boolean;
  vim: boolean;
  formatOnRun: boolean;
  checkAsYouType: boolean;
};

export const MIN_FONT_SIZE = 11;
export const MAX_FONT_SIZE = 22;

export const DEFAULT_SETTINGS: EditorSettings = {
  fontSize: 14,
  wrap: true,
  vim: false,
  formatOnRun: true,
  checkAsYouType: true,
};

export const clampFontSize = (n: number) => Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(n)));

/** Settings from what was saved (JSON). Anything missing or odd falls back to its default. */
export function parseSettings(raw: string | null): EditorSettings {
  const saved = parseObject(raw);
  const bool = (key: "wrap" | "vim" | "formatOnRun" | "checkAsYouType") =>
    typeof saved[key] === "boolean" ? saved[key] : DEFAULT_SETTINGS[key];
  return {
    fontSize: Number.isFinite(saved.fontSize) ? clampFontSize(saved.fontSize as number) : DEFAULT_SETTINGS.fontSize,
    wrap: bool("wrap"),
    vim: bool("vim"),
    formatOnRun: bool("formatOnRun"),
    checkAsYouType: bool("checkAsYouType"),
  };
}

export function parseObject(raw: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
