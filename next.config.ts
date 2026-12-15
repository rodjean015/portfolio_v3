import type { NextConfig } from "next";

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
