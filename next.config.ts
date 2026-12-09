import type { NextConfig } from "next";

// GitHub Pages project site: NEXT_PUBLIC_BASE_PATH=/spanish-sayhi (empty everywhere else, incl. native builds).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  trailingSlash: true,
  allowedDevOrigins: ["127.0.0.1"],
  images: { unoptimized: true },
  // A static PWA has no Node server, so Cache Components stay off.
  cacheComponents: false,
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
