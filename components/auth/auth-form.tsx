"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Loader2Icon } from "lucide-react";
import { focusRing } from "@/components/editor/ui";

export const authButton = `flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-[15.5px] font-bold text-app-ground hover:bg-[#e6deff] disabled:pointer-events-none disabled:opacity-70 ${focusRing}`;
export const authLink = `rounded-sm font-semibold text-white underline underline-offset-4 hover:text-app-violet-soft ${focusRing}`;
export const authNote = "mt-[22px] text-[15px] leading-relaxed text-app-muted";

/** The page's title and what it's for. `announce`: it just replaced a form, so move focus to it. */
export function AuthTitle({ title, children, announce = false }: { title: string; children: ReactNode; announce?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (announce) ref.current?.focus();
  }, [announce]);
  return (
    <>
      <h2 ref={ref} tabIndex={announce ? -1 : undefined} className="text-[26px] leading-tight font-bold tracking-[-0.025em] outline-none">
        {title}
      </h2>
      <p className="mt-2 mb-[26px] text-[15.5px] leading-[1.55] wrap-anywhere text-app-soft">{children}</p>
    </>
  );
}

const tones = {
  good: "border-app-green/35 bg-app-green/10 text-app-green",
  info: "border-app-line-strong bg-app-card text-app-body",
  warn: "border-app-yellow/35 bg-app-yellow/10 text-app-yellow",
  bad: "border-app-coral/35 bg-app-coral-box text-app-coral",
};

export function Notice({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <p role={tone === "bad" || tone === "warn" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[14.5px] leading-normal ${tones[tone]}`}>
      {children}
    </p>
  );
}

export function Field({ label, name, hint, aside, ...input }: ComponentProps<"input"> & { label: string; name: string; hint?: string; aside?: ReactNode }) {
  return (
    <div className="relative">
      <label htmlFor={name} className="block w-fit pb-2 text-sm font-semibold text-app-body">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={`h-13 w-full rounded-xl border border-white/35 bg-app-ground/60 px-4 text-base font-medium text-white ${focusRing}`}
        {...input}
      />
      {/* After the input, so Tab goes from one field to the next. */}
      {aside ? <div className="absolute -top-4 right-0">{aside}</div> : null}
      {hint ? (
        <p id={`${name}-hint`} className="mt-2 text-[13.5px] text-app-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/**
 * A `key` for a form that turns into a message once it's sent, and `again` to go back to an empty one.
 * Leaving the page does that too: Next.js would otherwise keep the old message for the next visit.
 */
export function useFreshForm() {
  const [key, setKey] = useState(0);
  const again = () => setKey((n) => n + 1);
  useLayoutEffect(() => () => setKey((n) => n + 1), []);
  return { key, again };
}

/** Keeps what was typed when the server says no, and clears it (passwords too) on leaving the page. */
export function AuthForm({
  onSend,
  pending,
  notice,
  submit,
  children,
}: {
  onSend: (data: FormData) => void;
  pending: boolean;
  notice?: ReactNode;
  submit: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLFormElement>(null);
  // Next.js keeps the last pages alive but hidden, with everything typed into them.
  useEffect(() => {
    const form = ref.current;
    return () => form?.reset();
  }, []);

  return (
    // `post`: if JavaScript hasn't loaded yet, nothing typed here can end up in the address bar.
    <form
      ref={ref}
      method="post"
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending) onSend(new FormData(e.currentTarget));
      }}
    >
      {children}
      {notice}
      <button type="submit" disabled={pending} className={`${authButton} mt-1`}>
        {pending ? <Loader2Icon aria-hidden className="size-4 animate-spin motion-reduce:animate-none" /> : null}
        {submit}
      </button>
    </form>
  );
}
