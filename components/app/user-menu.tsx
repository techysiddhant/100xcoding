"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOutIcon, MessageSquareIcon, ShieldIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { feedbackUrl } from "@/lib/site";

/** The signed-in user's initials, name and email, with Admin (for admins), Send feedback and Sign out. */
export function UserMenu({ name, email, isAdmin }: { name: string; email: string; isAdmin: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Close on a click anywhere outside the menu, or on Escape. (A full-screen overlay
  // can't do this here: the header's backdrop blur would clip it to the header.)
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function signOut() {
    setPending(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="grid size-9 place-items-center rounded-full bg-brand/25 text-xs font-semibold text-brand-soft ring-1 ring-brand/40 transition-colors hover:bg-brand/35"
      >
        {initials || "?"}
        <span className="sr-only">Account menu</span>
      </button>
      {open ? (
        <>
          <div role="menu" className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-xl shadow-black/40">
            <div className="border-b border-white/10 px-4 py-3">
              <p className="truncate text-sm font-medium text-white">{name}</p>
              <p className="truncate text-xs text-white/50">{email}</p>
            </div>
            {isAdmin ? (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/80 hover:bg-white/5"
              >
                <ShieldIcon className="size-4" /> Admin
              </Link>
            ) : null}
            <a
              href={feedbackUrl}
              target={feedbackUrl.startsWith("mailto:") ? undefined : "_blank"}
              rel="noreferrer"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/80 hover:bg-white/5"
            >
              <MessageSquareIcon className="size-4" /> Send feedback
            </a>
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              disabled={pending}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-white/80 hover:bg-white/5 disabled:opacity-60"
            >
              <LogOutIcon className="size-4" /> {pending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
