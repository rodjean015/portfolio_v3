import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/app/lib/auth/server";
import { deletePost } from "@/app/lib/admin/actions";
import PostForm from "@/app/components/admin/PostForm";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import { dangerButton } from "@/app/components/admin/ui";

export const metadata: Metadata = { title: "Edit post" };
export const instant = false;

export default async function EditPost({ params }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: post } = await supabase
    .from("posts")
    .select("id,title,slug,excerpt,content,cover_image,published")
    .eq("id", id)
    .maybeSingle();
  if (!post) notFound();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Edit post</h1>
        {post.published && (
          <Link href={`/blog/${post.slug}`} target="_blank" className="text-sm text-zinc-600 hover:text-[var(--foreground)] dark:text-zinc-400">
            View live ↗
          </Link>
        )}
      </div>
      <div className="mt-8 rounded-3xl border border-black/[.08] bg-white p-6 sm:p-8 dark:border-white/[.08] dark:bg-white/[.03]">
        <PostForm post={post} />
      </div>
      <form action={deletePost} className="mt-6 flex items-center justify-between gap-4 rounded-3xl border border-rose-500/30 p-5">
        <input type="hidden" name="id" value={post.id} />
        <p className="text-sm text-zinc-700 dark:text-zinc-300">Delete this post permanently.</p>
        <ConfirmButton message={`Delete "${post.title}"? This can't be undone.`} className={dangerButton}>
          Delete post
        </ConfirmButton>
      </form>
    </>
  );
}
