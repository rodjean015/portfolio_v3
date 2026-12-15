import type { SupabaseClient } from "@supabase/supabase-js";

/** Distinct categories already used, for the category suggestions in the link form. */
export async function linkCategories(supabase: SupabaseClient) {
  const { data } = await supabase.from("affiliate_links").select("category");
  return [...new Set((data ?? []).map((r) => r.category as string | null).filter((c): c is string => Boolean(c)))].sort();
}
