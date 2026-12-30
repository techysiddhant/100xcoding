"use client";

import type { ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { mainButton, popup, quietButton } from "./ui";

/** Asks before something that costs a submit or replaces code. */
export function ConfirmDialog({
  open,
  title,
  description,
  children,
  cancel,
  action,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  cancel: string;
  action: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/70" />
        <AlertDialog.Popup className={`${popup} fixed top-1/2 left-1/2 w-[calc(100vw-32px)] max-w-sm -translate-1/2 p-6`}>
          <AlertDialog.Title className="text-lg font-bold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-relaxed text-app-soft">{description}</AlertDialog.Description>
          {children}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <AlertDialog.Close className={quietButton}>{cancel}</AlertDialog.Close>
            <button type="button" onClick={onConfirm} className={mainButton}>
              {action}
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
