/** Shared looks for the coding page's controls. Small on a desktop toolbar, finger-sized when stacked. */
export const focusRing = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-app-violet-soft";

const tool = `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-semibold whitespace-nowrap max-[900px]:h-11 ${focusRing}`;
export const toolButton = `${tool} text-app-soft hover:bg-app-raised hover:text-app-text disabled:pointer-events-none disabled:text-app-faint`;
export const toggle = (on: boolean) => `${tool} ${on ? "bg-app-line text-white" : "text-app-muted hover:text-app-text"}`;

export const quietButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-app-line-strong px-4 text-sm font-semibold text-app-text hover:bg-app-raised ${focusRing}`;
export const mainButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-app-violet px-5 text-sm font-bold text-app-violet-ink hover:bg-app-violet-soft ${focusRing}`;
/** A second call to action beside a main button. */
export const lightButton = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-sm font-bold text-app-ground hover:bg-app-body ${focusRing}`;

export const popup = "z-50 rounded-[14px] border border-app-line-strong bg-app-popover text-app-text shadow-[0_24px_60px_#000] outline-none";
