"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { currentTheme, followSystemTheme, setTheme } from "@/app/lib/theme";

/**
 * Theme switch in two looks: a round sun/moon button (`icon`) or a labelled
 * switch row for menus (`row`). What shows is pure CSS (`dark:` variants), so the
 * server render matches whatever theme the init script picked: no hydration mismatch.
 */
export default function ThemeToggle({
  className = "",
  variant = "icon",
}: {
  className?: string;
  variant?: "icon" | "row";
}) {
  const iconsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => followSystemTheme(), []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    const rect = e.currentTarget.getBoundingClientRect();
    setTheme(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        iconsRef.current,
        { rotation: -90, scale: 0.5 },
        { rotation: 0, scale: 1, duration: 0.6, ease: "back.out(2.2)" }
      );
    }
  };

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label="Toggle dark mode"
        className={`flex w-full items-center justify-between rounded-2xl border border-black/[.08] px-4 py-3 text-left outline-none transition-colors hover:bg-black/[.03] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.1] dark:hover:bg-white/[.04] ${className}`}
      >
        <span className="flex flex-col">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">Appearance</span>
          <span className="mt-0.5 text-sm font-medium text-[var(--foreground)]">
            <span className="dark:hidden">Light mode</span>
            <span className="hidden dark:inline">Dark mode</span>
          </span>
        </span>
        {/* Switch: knob slides right in dark mode */}
        <span className="relative h-7 w-12 shrink-0 rounded-full bg-zinc-200 transition-colors duration-300 dark:bg-emerald-500">
          <span className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-zinc-700 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] dark:translate-x-5 dark:text-emerald-600">
            <span ref={iconsRef} className="relative block h-3 w-3">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden className="absolute inset-0 h-3 w-3 dark:hidden">
                <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2.4" />
                <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden className="absolute inset-0 hidden h-3 w-3 dark:block">
                <path d="M20.5 14.1A8.5 8.5 0 0 1 9.9 3.5a8.5 8.5 0 1 0 10.6 10.6Z" fill="currentColor" />
              </svg>
            </span>
          </span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className={`grid h-9 w-9 place-items-center rounded-full border border-black/[.08] text-[var(--foreground)] outline-none transition-colors duration-300 hover:bg-black/[.05] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.1] dark:hover:bg-white/[.08] ${className}`}
    >
      <span ref={iconsRef} className="relative block h-4 w-4">
        {/* Moon: shown in light mode */}
        <svg viewBox="0 0 24 24" fill="none" aria-hidden className="absolute inset-0 h-4 w-4 dark:hidden">
          <path
            d="M20.5 14.1A8.5 8.5 0 0 1 9.9 3.5a8.5 8.5 0 1 0 10.6 10.6Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        {/* Sun: shown in dark mode */}
        <svg viewBox="0 0 24 24" fill="none" aria-hidden className="absolute inset-0 hidden h-4 w-4 dark:block">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </button>
  );
}
