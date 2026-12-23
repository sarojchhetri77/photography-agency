import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // TEMPORARY: Unsplash stock stands in until the studio's own photos arrive (src/data/mock/stock.ts).
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-*" },
      // TEMPORARY: the showreel's poster frame comes from its Pexels stock clip (src/data/mock/media.ts).
      { protocol: "https", hostname: "images.pexels.com", pathname: "/videos/**" },
    ],
    qualities: [75],
  },
  experimental: {
    // Three root layouts (agency, weddings, admin) → one global 404 for unmatched URLs.
    globalNotFound: true,
  },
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
