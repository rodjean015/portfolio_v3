import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

/**
 * Refresh hook: clears cached Supabase data so changes show up on the next page view
 * instead of within the hourly refresh (see app/lib/supabase.ts).
 *
 * Called by Supabase Database Webhooks on INSERT / UPDATE / DELETE:
 *   POST /api/revalidate
 *   Authorization: Bearer <REVALIDATE_SECRET>
 *   body: { "type": "UPDATE", "table": "posts", "record": {...}, "old_record": {...} }
 *
 * Can also be triggered by hand: POST /api/revalidate?table=posts (same header).
 */

// Which cache tags each table feeds (must match the cacheTag calls in app/lib/supabase.ts).
const TAGS_BY_TABLE: Record<string, string[]> = {
  posts: ["posts"],
  affiliate_links: ["affiliate-links"],
};

function authorized(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!process.env.REVALIDATE_SECRET) {
    return Response.json({ error: "REVALIDATE_SECRET is not configured" }, { status: 500 });
  }
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let table = new URL(request.url).searchParams.get("table");
  if (!table) {
    try {
      const body = (await request.json()) as { table?: unknown };
      if (typeof body.table === "string") table = body.table;
    } catch {
      // no / invalid JSON body
    }
  }

  const tags = table ? TAGS_BY_TABLE[table] : undefined;
  if (!tags) {
    return Response.json(
      { error: `Unknown table "${table}". Expected one of: ${Object.keys(TAGS_BY_TABLE).join(", ")}` },
      { status: 400 }
    );
  }

  // expire: 0 → the next request fetches fresh data instead of being served the old copy.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  return Response.json({ revalidated: true, table, tags });
}
