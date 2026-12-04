"use client";

import { useEffect, useId, useRef, useState } from "react";
import { content } from "@/lib/content";

type Choice = "accepted" | "rejected" | null;

/** Cookie preferences in local component state only: nothing is stored or sent. */
export default function CookiePopover() {
  const { cookies } = content;
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const decide = (value: Exclude<Choice, null>) => {
    setChoice(value);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={cookies.title}
          className="absolute right-0 bottom-16 w-[min(18rem,calc(100vw-2rem))] rounded-3xl border border-espresso/10 bg-cream p-5 shadow-soft"
        >
          <p className="font-display text-lg font-bold text-espresso">{cookies.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{cookies.body}</p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => decide("accepted")}
              className="flex-1 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-mocha"
            >
              {cookies.accept}
            </button>
            <button
              type="button"
              onClick={() => decide("rejected")}
              className="flex-1 rounded-full border border-espresso/20 px-4 py-2.5 text-sm font-semibold text-espresso transition-colors hover:border-espresso"
            >
              {cookies.reject}
            </button>
          </div>
        </div>
      )}

      <p role="status" className="sr-only">
        {choice ? cookies[choice] : ""}
      </p>

      <button
        type="button"
        aria-label={cookies.buttonLabel}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="grid size-12 place-items-center rounded-full bg-cream text-mocha shadow-soft ring-1 ring-espresso/10 transition-transform hover:-translate-y-0.5"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3Z" />
          <circle cx="8.5" cy="11" r="0.6" fill="currentColor" />
          <circle cx="12" cy="15.5" r="0.6" fill="currentColor" />
          <circle cx="15.5" cy="13" r="0.6" fill="currentColor" />
          <circle cx="9" cy="16" r="0.6" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
