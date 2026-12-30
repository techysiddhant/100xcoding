import { parseObject } from "./settings";

/** Which panels show: all three, only the code, or only the preview. */
export type Layout = "split" | "focus" | "preview";

/** What the learner dragged the panels to. */
export type PanelSizes = {
  /** Ticket width, in px. */
  ticket: number;
  /** The preview's share of the room left beside the ticket, 0 to 1. */
  preview: number;
  /** Height of the checks and console panel, in px. */
  output: number;
};

export type PanelKey = keyof PanelSizes;

export const DEFAULT_SIZES: PanelSizes = { ticket: 348, preview: 0.41, output: 248 };

export const SIZE_LIMITS: Record<PanelKey, { min: number; max: number; step: number }> = {
  ticket: { min: 260, max: 620, step: 16 },
  preview: { min: 0.2, max: 0.65, step: 0.02 },
  output: { min: 96, max: 640, step: 16 },
};

export function clampSize(key: PanelKey, value: number): number {
  const { min, max } = SIZE_LIMITS[key];
  return Math.min(max, Math.max(min, value));
}

export function parseWorkspaceView(raw: string | null): { layout: Layout; sizes: PanelSizes } {
  const saved = parseObject(raw);
  const savedSizes = (saved.sizes && typeof saved.sizes === "object" ? saved.sizes : {}) as Record<string, unknown>;
  const size = (key: PanelKey) => (Number.isFinite(savedSizes[key]) ? clampSize(key, savedSizes[key] as number) : DEFAULT_SIZES[key]);
  return {
    layout: saved.layout === "focus" || saved.layout === "preview" ? saved.layout : "split",
    sizes: { ticket: size("ticket"), preview: size("preview"), output: size("output") },
  };
}

/** Where a separator sits between its limits, 0 to 100, for `aria-valuenow`. */
export function sizePercent(key: PanelKey, value: number): number {
  const { min, max } = SIZE_LIMITS[key];
  return Math.round(((clampSize(key, value) - min) / (max - min)) * 100);
}
