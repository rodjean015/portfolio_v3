"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServer, getAdmin } from "@/app/lib/auth/server";

/**
 * Admin mutations. Every action re-verifies the admin (never trust the page that rendered
 * the form), then writes with the admin's own session so row-level security applies.
 * Saving refreshes the public pages immediately via updateTag.
 */

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
} | null;

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function isHttpUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

async function adminClient() {
  const admin = await getAdmin();
  return admin.status === "admin" ? admin.supabase : null;
}

const NOT_ALLOWED: FormState = { error: "Your session has expired or you don't have admin access. Sign in again." };

// ── Auth ────────────────────────────────────────────────────────────────

export async function signIn(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", values: { email } };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email or password is incorrect.", values: { email } };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access.", values: { email } };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ── Posts ───────────────────────────────────────────────────────────────

export async function savePost(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = {
    title: str(fd, "title"),
    slug: str(fd, "slug"),
    excerpt: str(fd, "excerpt"),
    content: String(fd.get("content") ?? "").trim(),
    cover_image: str(fd, "cover_image"),
    published: fd.get("published") === "on" ? "on" : "",
  };
  const id = str(fd, "id");
  const slug = slugify(values.slug || values.title);

  const fieldErrors: Record<string, string> = {};
  if (values.title.length < 2 || values.title.length > 200) fieldErrors.title = "Title must be 2–200 characters.";
  if (!slug) fieldErrors.slug = "Add a slug (letters, numbers and dashes).";
  if (!values.content) fieldErrors.content = "Write some content.";
  if (values.excerpt.length > 300) fieldErrors.excerpt = "Keep the excerpt under 300 characters.";
  if (values.cover_image && !isHttpUrl(values.cover_image)) fieldErrors.cover_image = "Must be a full image URL.";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  const supabase = await adminClient();
  if (!supabase) return { ...NOT_ALLOWED, values };

  const row = {
    title: values.title,
    slug,
    excerpt: values.excerpt || null,
    content: values.content,
    cover_image: values.cover_image || null,
    published: values.published === "on",
  };

  const { data, error } = id
    ? await supabase.from("posts").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id).select("id")
    : await supabase.from("posts").insert(row).select("id");

  if (error) {
    if (error.code === "23505") {
      return { error: "Please fix the highlighted fields.", fieldErrors: { slug: "Another post already uses this slug." }, values };
    }
    return { error: `Couldn't save: ${error.message}`, values };
  }
  if (!data?.length) return { ...NOT_ALLOWED, values };

  updateTag("posts");
  redirect("/admin/posts");
}

export async function deletePost(fd: FormData) {
  const supabase = await adminClient();
  if (!supabase) redirect("/admin/login");
  await supabase.from("posts").delete().eq("id", str(fd, "id"));
  updateTag("posts");
  redirect("/admin/posts");
}

export async function setPostPublished(fd: FormData) {
  const supabase = await adminClient();
  if (!supabase) redirect("/admin/login");
  await supabase
    .from("posts")
    .update({ published: fd.get("published") === "true", updated_at: new Date().toISOString() })
    .eq("id", str(fd, "id"));
  updateTag("posts");
}

// ── Affiliate links ─────────────────────────────────────────────────────

export async function saveLink(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = {
    title: str(fd, "title"),
    url: str(fd, "url"),
    category: str(fd, "category"),
    description: String(fd.get("description") ?? "").trim(),
    image: str(fd, "image"),
    active: fd.get("active") === "on" ? "on" : "",
  };
  const id = str(fd, "id");

  const fieldErrors: Record<string, string> = {};
  if (values.title.length < 2 || values.title.length > 300) fieldErrors.title = "Title must be 2–300 characters.";
  if (!isHttpUrl(values.url)) fieldErrors.url = "Enter the full affiliate link (https://…).";
  if (values.image && !isHttpUrl(values.image)) fieldErrors.image = "Must be a full image URL.";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  const supabase = await adminClient();
  if (!supabase) return { ...NOT_ALLOWED, values };

  const row = {
    title: values.title,
    url: values.url,
    category: values.category || null,
    description: values.description || null,
    image: values.image || null,
    active: values.active === "on",
  };

  const { data, error } = id
    ? await supabase.from("affiliate_links").update(row).eq("id", id).select("id")
    : await supabase.from("affiliate_links").insert(row).select("id");

  if (error) return { error: `Couldn't save: ${error.message}`, values };
  if (!data?.length) return { ...NOT_ALLOWED, values };

  updateTag("affiliate-links");
  redirect("/admin/links");
}

export async function deleteLink(fd: FormData) {
  const supabase = await adminClient();
  if (!supabase) redirect("/admin/login");
  await supabase.from("affiliate_links").delete().eq("id", str(fd, "id"));
  updateTag("affiliate-links");
  redirect("/admin/links");
}

export async function setLinkActive(fd: FormData) {
  const supabase = await adminClient();
  if (!supabase) redirect("/admin/login");
  await supabase.from("affiliate_links").update({ active: fd.get("active") === "true" }).eq("id", str(fd, "id"));
  updateTag("affiliate-links");
}
