"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/links", label: "Affiliate products" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm text-zinc-600 outline-none transition-colors hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 aria-[current=page]:bg-black/[.06] aria-[current=page]:text-[var(--foreground)] dark:text-zinc-400 dark:aria-[current=page]:bg-white/[.08]"
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
