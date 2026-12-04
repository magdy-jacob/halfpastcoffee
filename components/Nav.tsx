"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { content } from "@/lib/content";

const SCROLL_THRESHOLD = 40;

function useScrolledPast(threshold: number) {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("scroll", onChange, { passive: true });
      return () => window.removeEventListener("scroll", onChange);
    },
    () => window.scrollY > threshold,
    () => false,
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </svg>
  );
}

export default function Nav() {
  const { brand, nav } = content;
  const scrolled = useScrolledPast(SCROLL_THRESHOLD);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        solid ? "border-espresso/10 bg-cream/75 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-(--nav-h) max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
        <a href="#home" className="flex flex-col leading-none" aria-label={`${brand.wordmark}, ${brand.tagline}`}>
          <span className="font-display text-[1.35rem] font-extrabold tracking-wide text-espresso sm:text-2xl">{brand.wordmark}</span>
          <span className="mt-0.5 text-[11px] font-medium tracking-[0.18em] text-mocha uppercase">{brand.tagline}</span>
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {nav.links.map((link) => (
            <li key={link.label}>
              <a href={link.href} className="text-[15px] font-medium text-ink/80 transition-colors hover:text-espresso">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label={nav.searchLabel}
            className="grid size-10 place-items-center rounded-full text-espresso transition-colors hover:bg-espresso/5"
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            className="hidden rounded-full border border-espresso/20 bg-cream px-5 py-2 text-sm font-semibold text-espresso transition-colors hover:border-espresso hover:bg-espresso hover:text-cream sm:inline-flex"
          >
            {nav.signIn}
          </button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.menuClose : nav.menuOpen}
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-espresso hover:bg-espresso/5 lg:hidden"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      <div id="mobile-menu" hidden={!open} className="border-t border-espresso/10 px-5 pt-2 pb-5 lg:hidden">
        <ul className="flex flex-col">
          {nav.links.map((link) => (
            <li key={link.label}>
              <a href={link.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-medium text-espresso">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-3 rounded-full bg-espresso px-6 py-2.5 text-sm font-semibold text-cream sm:hidden"
        >
          {nav.signIn}
        </button>
      </div>
    </header>
  );
}
