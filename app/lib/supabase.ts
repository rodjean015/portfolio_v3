import { cacheLife, cacheTag } from "next/cache";

/**
 * Read-only access to the public tables in supabase/schema.sql, through the Supabase REST
 * API with the anon key. Row-level security only exposes published posts and active
 * affiliate links; the queries filter the same way so intent is explicit.
 *
 * Results are cached ("hours" profile: refreshed in the background at most hourly), so
 * pages stay static and fast. New or edited rows show up within about an hour.
 */

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  created_at: string;
  updated_at: string;
};

export type PostSummary = Omit<Post, "content">;

export type AffiliateLink = {
  id: string;
  title: string;
  description: string | null;
  url: string;
  image: string | null;
  category: string | null;
  created_at: string;
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function select<T>(table: string, query: string): Promise<T[]> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error("Supabase env vars are missing; returning no rows for", table);
    return [];
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (!res.ok) {
      console.error(`Supabase ${table} query failed: ${res.status} ${await res.text()}`);
      return [];
    }
    return (await res.json()) as T[];
  } catch (error) {
    console.error(`Supabase ${table} query failed:`, error);
    return [];
  }
}

const SUMMARY_FIELDS = "id,title,slug,excerpt,cover_image,created_at,updated_at";

export async function getPublishedPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return select<PostSummary>("posts", `select=${SUMMARY_FIELDS}&published=eq.true&order=created_at.desc`);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post:${slug}`);
  const rows = await select<Post>(
    "posts",
    `select=${SUMMARY_FIELDS},content&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`
  );
  return rows[0] ?? null;
}

export async function getAffiliateLinks(): Promise<AffiliateLink[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("affiliate-links");
  return select<AffiliateLink>(
    "affiliate_links",
    "select=id,title,description,url,image,category,created_at&active=eq.true&order=created_at.desc"
  );
}

/** Split plain-text content (blank line = new paragraph) into paragraphs. */
export function toParagraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** "Aug 30, 2026" — formatted in UTC so server and client agree. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso)
  );
}
