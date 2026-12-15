"use client";

import { useActionState } from "react";
import Link from "next/link";
import { savePost } from "@/app/lib/admin/actions";
import type { Post } from "@/app/lib/supabase";
import { Field, describe, inputClass, secondaryButton } from "@/app/components/admin/ui";
import ImageField from "@/app/components/admin/ImageField";
import SubmitButton from "@/app/components/admin/SubmitButton";

type EditablePost = Pick<Post, "id" | "title" | "slug" | "excerpt" | "content" | "cover_image"> & { published: boolean };

export default function PostForm({ post }: { post?: EditablePost }) {
  const [state, action] = useActionState(savePost, null);
  // After a failed save, show what was submitted; otherwise the stored post.
  const v = state?.values;
  const e = state?.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-6">
      {post && <input type="hidden" name="id" value={post.id} />}

      <Field id="title" label="Title" error={e.title}>
        <input id="title" name="title" required defaultValue={v?.title ?? post?.title} className={inputClass} {...describe("title", e.title)} />
      </Field>

      <Field id="slug" label="Slug" hint="The URL: /blog/your-slug. Leave empty to generate it from the title." error={e.slug}>
        <input
          id="slug"
          name="slug"
          defaultValue={v?.slug ?? post?.slug}
          placeholder="generated-from-title"
          className={`${inputClass} font-mono`}
          {...describe("slug", e.slug, "hint")}
        />
      </Field>

      <Field id="excerpt" label="Excerpt" hint="One or two sentences shown on the blog list and in search results." error={e.excerpt}>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          defaultValue={v?.excerpt ?? post?.excerpt ?? ""}
          className={inputClass}
          {...describe("excerpt", e.excerpt, "hint")}
        />
      </Field>

      <ImageField name="cover_image" label="Cover image" defaultValue={v?.cover_image ?? post?.cover_image} error={e.cover_image} />

      <Field id="content" label="Content" hint="Plain text. Leave a blank line between paragraphs." error={e.content}>
        <textarea
          id="content"
          name="content"
          rows={16}
          required
          defaultValue={v?.content ?? post?.content}
          className={`${inputClass} leading-7`}
          {...describe("content", e.content, "hint")}
        />
      </Field>

      <label className="flex items-center gap-3 text-sm text-[var(--foreground)]">
        <input
          type="checkbox"
          name="published"
          defaultChecked={v ? v.published === "on" : (post?.published ?? false)}
          className="h-4 w-4 accent-emerald-600"
        />
        Published (visible on the site)
      </label>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-400">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-black/[.08] pt-6 dark:border-white/[.1]">
        <SubmitButton pendingLabel="Saving…">{post ? "Save changes" : "Create post"}</SubmitButton>
        <Link href="/admin/posts" className={secondaryButton}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
