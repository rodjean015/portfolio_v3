import type { MetadataRoute } from "next";
import { site } from "@/app/data/site";
import { getPublishedPosts } from "@/app/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${site.url}/affiliate`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
