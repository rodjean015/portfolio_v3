import type { NextConfig } from "next";

// Blog covers and product images are uploaded to the public "media" bucket in Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseMedia = supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)] : [];

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  images: {
    // AVIF is ~20–30% smaller than WebP; browsers without it fall back to WebP.
    formats: ["image/avif", "image/webp"],
    // Optimized images are re-generated at most weekly (default is 4 hours).
    minimumCacheTTL: 604800,
    remotePatterns: supabaseMedia,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
