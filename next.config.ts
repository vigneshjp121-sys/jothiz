import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export outputs pure HTML/CSS/JS to `out/` for Cloudflare Pages free tier.
  output: "export",
  trailingSlash: false,
  images: {
    // Next.js runtime image optimizer is unavailable in static export;
    // build-time WebP/AVIF assets are generated via `scripts/optimize-images.mjs`.
    unoptimized: true
  },
  reactStrictMode: true,
  poweredByHeader: false
};

export default nextConfig;
