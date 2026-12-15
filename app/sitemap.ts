import type { MetadataRoute } from "next";
import { site } from "@/app/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/affiliate`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
