import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/app/lib/auth/server";
import { deleteLink, setLinkActive } from "@/app/lib/admin/actions";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import { dangerButton, primaryButton, secondaryButton } from "@/app/components/admin/ui";

export const metadata: Metadata = { title: "Affiliate products" };
export const instant = false;

export default async function AdminLinks() {
  const { supabase } = await requireAdmin();
  const { data: links, error } = await supabase
    .from("affiliate_links")
    .select("id,title,url,image,category,active")
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Affiliate products</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Shown in &ldquo;Gear I recommend&rdquo; on the affiliate page.</p>
        </div>
        <Link href="/admin/links/new" className={primaryButton}>
          Add product
        </Link>
      </div>

      {error && <p role="alert" className="mt-6 text-sm text-rose-700 dark:text-rose-400">Couldn&apos;t load products: {error.message}</p>}

      {links?.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-black/[.12] p-10 text-center text-sm text-zinc-600 dark:border-white/[.14] dark:text-zinc-400">
          No products yet.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-black/[.08] overflow-hidden rounded-3xl border border-black/[.08] bg-white dark:divide-white/[.08] dark:border-white/[.08] dark:bg-white/[.03]">
          {links?.map((link) => (
            <li key={link.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                {link.image && (
                  // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                  <img src={link.image} alt="" className="h-full w-full object-contain" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      link.active
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                        : "bg-black/[.06] text-zinc-700 dark:bg-white/[.08] dark:text-zinc-300"
                    }`}
                  >
                    {link.active ? "Active" : "Hidden"}
                  </span>
                  {link.category && <span className="text-xs text-zinc-600 dark:text-zinc-400">{link.category}</span>}
                </div>
                <p className="mt-1 line-clamp-1 font-semibold text-[var(--foreground)]">{link.title}</p>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{link.url}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/links/${link.id}`} className={secondaryButton}>
                  Edit
                </Link>
                <form action={setLinkActive}>
                  <input type="hidden" name="id" value={link.id} />
                  <input type="hidden" name="active" value={String(!link.active)} />
                  <button type="submit" className={secondaryButton}>
                    {link.active ? "Hide" : "Show"}
                  </button>
                </form>
                <form action={deleteLink}>
                  <input type="hidden" name="id" value={link.id} />
                  <ConfirmButton message={`Delete "${link.title}"? This can't be undone.`} className={dangerButton}>
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
