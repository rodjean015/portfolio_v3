import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/app/lib/auth/server";
import { deletePost, setPostPublished } from "@/app/lib/admin/actions";
import { formatDate } from "@/app/lib/supabase";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import { dangerButton, primaryButton, secondaryButton } from "@/app/components/admin/ui";

export const metadata: Metadata = { title: "Posts" };
export const instant = false;

export default async function AdminPosts() {
  const { supabase } = await requireAdmin();
  const { data: posts, error } = await supabase
    .from("posts")
    .select("id,title,slug,published,cover_image,created_at,updated_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Posts</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Drafts are only visible here.</p>
        </div>
        <Link href="/admin/posts/new" className={primaryButton}>
          New post
        </Link>
      </div>

      {error && <p role="alert" className="mt-6 text-sm text-rose-700 dark:text-rose-400">Couldn&apos;t load posts: {error.message}</p>}

      {posts?.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-black/[.12] p-10 text-center text-sm text-zinc-600 dark:border-white/[.14] dark:text-zinc-400">
          No posts yet.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-black/[.08] overflow-hidden rounded-3xl border border-black/[.08] bg-white dark:divide-white/[.08] dark:border-white/[.08] dark:bg-white/[.03]">
          {posts?.map((post) => (
            <li key={post.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                {post.cover_image && (
                  // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                  <img src={post.cover_image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      post.published
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                        : "bg-black/[.06] text-zinc-700 dark:bg-white/[.08] dark:text-zinc-300"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">Updated {formatDate(post.updated_at)}</span>
                </div>
                <p className="mt-1 truncate font-semibold text-[var(--foreground)]">{post.title}</p>
                <p className="truncate font-mono text-xs text-zinc-600 dark:text-zinc-400">/blog/{post.slug}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/posts/${post.id}`} className={secondaryButton}>
                  Edit
                </Link>
                <form action={setPostPublished}>
                  <input type="hidden" name="id" value={post.id} />
                  <input type="hidden" name="published" value={String(!post.published)} />
                  <button type="submit" className={secondaryButton}>
                    {post.published ? "Unpublish" : "Publish"}
                  </button>
                </form>
                <form action={deletePost}>
                  <input type="hidden" name="id" value={post.id} />
                  <ConfirmButton message={`Delete "${post.title}"? This can't be undone.`} className={dangerButton}>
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
