import type { ReactNode } from "react";

/** Shared admin form styling. */
export const inputClass =
  "w-full rounded-xl border border-black/[.12] bg-white px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-zinc-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/30 aria-[invalid=true]:border-rose-500 dark:border-white/[.14] dark:bg-white/[.04]";

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-[var(--foreground)]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-zinc-600 dark:text-zinc-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** aria props tying an input to its error / hint text. */
export function describe(id: string, error?: string, hint?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--background)] outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-black/[.12] px-4 py-2 text-sm font-medium text-[var(--foreground)] outline-none transition-colors hover:bg-black/[.04] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.14] dark:hover:bg-white/[.06]";

export const dangerButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/40 px-4 py-2 text-sm font-medium text-rose-700 outline-none transition-colors hover:bg-rose-500/10 focus-visible:ring-2 focus-visible:ring-rose-400/60 dark:text-rose-400";
