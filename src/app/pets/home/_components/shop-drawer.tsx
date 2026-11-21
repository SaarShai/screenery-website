"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function ShopDrawer({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[34rem] overflow-hidden border-l border-[#d8d0c1] bg-[#faf7f1] p-0 text-[#1a1714] shadow-[-12px_0_56px_#1a171426] backdrop:bg-[#1a1714]/55 open:translate-x-0 motion-safe:transition-[translate,display,overlay] motion-safe:duration-250 motion-safe:[transition-behavior:allow-discrete] motion-safe:not-open:translate-x-full motion-safe:starting:open:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between gap-5 border-b border-[#d8d0c1] px-5 py-4 sm:px-8">
          <h2 id={titleId} className="font-display text-3xl font-light sm:text-4xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close panel" className="grid size-11 shrink-0 place-items-center border border-[#d8d0c1] hover:bg-[#ece5d8]">
            <X aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
