"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { DEFAULT_SIZES, SIZE_LIMITS, clampSize, sizePercent, type PanelKey } from "@/lib/workspace/layout";

/**
 * The line between two panels: drag it, use the arrow keys, or double-click to put it back.
 * `measure` turns a pointer position into the panel's size.
 */
export function PanelHandle({
  panel,
  label,
  controls,
  size,
  measure,
  onResize,
  className = "",
}: {
  panel: PanelKey;
  label: string;
  /** The id of the panel it resizes. */
  controls: string;
  size: number;
  measure: (x: number, y: number) => number;
  /** `done` is false while dragging, so sizes are saved once at the end. */
  onResize: (size: number, done: boolean) => void;
  className?: string;
}) {
  const across = panel === "output"; // a horizontal line, dragged up and down
  const resize = (value: number, done: boolean) => onResize(clampSize(panel, value), done);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.focus();
    // Captured, so the preview's frame can't swallow the drag as the pointer crosses it.
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointer(e: PointerEvent<HTMLDivElement>, done: boolean) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(measure(e.clientX, e.clientY), done);
  }
  function onKeyDown(e: KeyboardEvent) {
    const { step, min, max } = SIZE_LIMITS[panel];
    const by = e.shiftKey ? step * 4 : step;
    // The preview and the bottom panel sit after their line, so moving it back makes them bigger.
    const [bigger, smaller] = across ? ["ArrowUp", "ArrowDown"] : panel === "ticket" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    const next = { [bigger]: size + by, [smaller]: size - by, Home: min, End: max, Enter: DEFAULT_SIZES[panel] }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    resize(next, true);
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={across ? "horizontal" : "vertical"}
      aria-label={label}
      aria-controls={controls}
      aria-valuenow={sizePercent(panel, size)}
      aria-valuemin={0}
      aria-valuemax={100}
      title="Drag to resize. Double-click to reset."
      onPointerDown={onPointerDown}
      onPointerMove={(e) => onPointer(e, false)}
      onPointerUp={(e) => onPointer(e, true)}
      onKeyDown={onKeyDown}
      onDoubleClick={() => resize(DEFAULT_SIZES[panel], true)}
      className={`group relative z-10 shrink-0 touch-none bg-app-line outline-none max-[900px]:hidden ${
        across ? "h-px cursor-row-resize" : "w-px cursor-col-resize"
      } ${className}`}
    >
      {/* Wider than the line it draws, so it's easy to grab. */}
      <span className={`absolute ${across ? "inset-x-0 -inset-y-1.5" : "inset-y-0 -inset-x-1.5"}`} />
      <span
        className={`absolute bg-app-violet-soft opacity-0 group-hover:opacity-60 group-focus-visible:opacity-100 group-active:opacity-100 ${
          across ? "inset-x-0 -inset-y-px" : "inset-y-0 -inset-x-px"
        }`}
      />
    </div>
  );
}
