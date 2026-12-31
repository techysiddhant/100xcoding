"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { LogOutIcon, MessageSquareIcon, ShieldIcon } from "lucide-react";
import { focusRing, popup } from "@/components/editor/ui";
import { authClient } from "@/lib/auth-client";
import { feedbackUrl } from "@/lib/site";

const item = "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm font-semibold outline-none data-highlighted:bg-app-line";

/** The signed-in user's initials, name and email, with Admin (for admins), Send feedback and Sign out. */
export function UserMenu({ name, email, isAdmin }: { name: string; email: string; isAdmin: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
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
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label="Account menu"
        className={`grid size-11 place-items-center rounded-full border border-app-line-strong bg-app-raised text-[13px] font-bold text-app-text hover:bg-app-line ${focusRing}`}
      >
        {initials || "?"}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} collisionPadding={14} className="z-50">
          <Menu.Popup className={`${popup} w-64 p-1.5`}>
            <div className="mb-1.5 border-b border-app-line px-3 pt-2 pb-3">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="truncate text-xs text-app-muted">{email}</p>
            </div>
            {isAdmin ? (
              <Menu.Item render={<Link href="/admin" />} className={item}>
                <ShieldIcon className="size-4 text-app-muted" /> Admin
              </Menu.Item>
            ) : null}
            <Menu.Item
              render={<a href={feedbackUrl} target={feedbackUrl.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" />}
              className={item}
            >
              <MessageSquareIcon className="size-4 text-app-muted" /> Send feedback
            </Menu.Item>
            <Menu.Item onClick={signOut} disabled={pending} closeOnClick={false} className={`${item} data-disabled:opacity-60`}>
              <LogOutIcon className="size-4 text-app-muted" /> {pending ? "Signing out…" : "Sign out"}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
