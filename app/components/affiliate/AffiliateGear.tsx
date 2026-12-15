"use client";

import { useState } from "react";
import Image from "next/image";
import type { AffiliateLink } from "@/app/lib/supabase";

/** "s.shopee.ph" → "Shopee", "amzn.to" → "Amzn": the store name for the button label. */
function storeName(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^(www|s|shop)\./, "");
    const name = host.split(".")[0];
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return "store";
  }
}

const ALL = "All";

export default function AffiliateGear({ items }: { items: AffiliateLink[] }) {
  const [category, setCategory] = useState(ALL);
  if (items.length === 0) return null;

  const categories = [ALL, ...new Set(items.map((i) => i.category).filter((c): c is string => Boolean(c)))];
  const shown = category === ALL ? items : items.filter((i) => i.category === category);

  return (
    <section id="gear" aria-labelledby="gear-title" className="mx-auto max-w-6xl px-6 pb-20 sm:pb-28">
      <div className="af-reveal grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">Gear I recommend</p>
          <h2
            id="gear-title"
            className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl"
          >
            On my desk, <span className="text-zinc-500">worth it.</span>
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-zinc-600 lg:justify-self-end dark:text-zinc-400">
          Hardware I use or rate. These are affiliate links: buying through them may earn me a small commission, at no
          extra cost to you.
        </p>
      </div>

      {categories.length > 2 && (
        <div role="group" aria-label="Filter by category" className="af-reveal mt-10 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className="rounded-full border border-black/[.1] px-4 py-1.5 text-sm text-zinc-700 outline-none transition-colors hover:border-black/[.2] focus-visible:ring-2 focus-visible:ring-emerald-400/60 aria-pressed:border-[var(--foreground)] aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)] dark:border-white/[.14] dark:text-zinc-300 dark:hover:border-white/[.3]"
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <ul className="af-reveal mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((item) => (
          <li key={item.id}>
            <a
              href={item.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-black/[.08] bg-white outline-none transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_24px_50px_-28px_rgba(16,185,129,0.45)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.08] dark:bg-white/[.02]"
            >
              <div className="relative aspect-square overflow-hidden bg-zinc-50 dark:bg-zinc-900">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                    className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-5xl font-semibold text-zinc-400">
                    {item.title[0]}
                  </span>
                )}
                {item.category && (
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-700 backdrop-blur dark:bg-zinc-950/80 dark:text-zinc-300">
                    {item.category}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="line-clamp-2 font-semibold leading-snug tracking-tight text-[var(--foreground)]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-line text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {item.description.replace(/\r\n/g, "\n").replace(/\n{2,}/g, "\n")}
                  </p>
                )}
                <span className="mt-5 inline-flex items-center justify-between border-t border-black/[.06] pt-4 text-sm font-medium text-[var(--foreground)] dark:border-white/[.08]">
                  View on {storeName(item.url)}
                  <span className="sr-only"> (opens in a new tab)</span>
                  <span
                    aria-hidden
                    className="grid h-8 w-8 place-items-center rounded-full border border-black/[.1] transition-[background-color,border-color,color,rotate] duration-300 group-hover:rotate-45 group-hover:border-emerald-500 group-hover:bg-emerald-500 group-hover:text-white dark:border-white/[.14]"
                  >
                    ↗
                  </span>
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
