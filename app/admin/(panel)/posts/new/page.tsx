import type { Metadata } from "next";
import { requireAdmin } from "@/app/lib/auth/server";
import PostForm from "@/app/components/admin/PostForm";

export const metadata: Metadata = { title: "New post" };
export const instant = false;

export default async function NewPost() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">New post</h1>
      <div className="mt-8 rounded-3xl border border-black/[.08] bg-white p-6 sm:p-8 dark:border-white/[.08] dark:bg-white/[.03]">
        <PostForm />
      </div>
    </>
  );
}
