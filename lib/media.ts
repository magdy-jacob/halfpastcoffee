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

/** Where the scroll-driven canvas plays: any width, unless reduced motion is on. Mirrors the `.seq` CSS. */
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

/** Phones get every 2nd frame, a lower DPR cap and a product-centred crop. */
export const PHONE_QUERY = "(max-width: 767px)";
