import Link from "next/link";
import { requireAdmin } from "@/app/lib/auth/server";
import { primaryButton, secondaryButton } from "@/app/components/admin/ui";

// Per-user page: allowed to block on navigation (it reads the session).
export const instant = false;

export default async function AdminHome() {
  const { supabase, user } = await requireAdmin();
  const [posts, links] = await Promise.all([
    supabase.from("posts").select("published"),
    supabase.from("affiliate_links").select("active"),
  ]);
  const p = posts.data ?? [];
  const l = links.data ?? [];

  const cards = [
    { label: "Published posts", value: p.filter((x) => x.published).length, sub: `${p.filter((x) => !x.published).length} drafts`, href: "/admin/posts" },
    { label: "Active products", value: l.filter((x) => x.active).length, sub: `${l.filter((x) => !x.active).length} hidden`, href: "/admin/links" },
  ];

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Overview</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Signed in as {user.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-3xl border border-black/[.08] bg-white p-6 outline-none transition-colors hover:border-emerald-500/40 focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.08] dark:bg-white/[.03]"
          >
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{c.label}</p>
            <p className="mt-2 text-4xl font-semibold tracking-tight text-[var(--foreground)]">{c.value}</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/posts/new" className={primaryButton}>
          New post
        </Link>
        <Link href="/admin/links/new" className={secondaryButton}>
          Add affiliate product
        </Link>
      </div>
    </>
  );
}
