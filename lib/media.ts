"use client";

import { useSyncExternalStore } from "react";

/** True on the client when `query` matches; always false during SSR and hydration. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Where the scroll-driven canvas plays: >= 768px and motion allowed. Mirrors the `.seq` CSS. */
export const MOTION_CANVAS_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
