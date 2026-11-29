import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=1 produces a fully static export in ./out for GitHub Pages, served under /<repo>.
 * The normal build (Vercel or `next start`) is unchanged.
 */
const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? process.env.PAGES_BASE_PATH ?? "/vertex-website" : undefined;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  ...(pages
    ? { output: "export" as const, basePath, trailingSlash: true, images: { unoptimized: true } }
    : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "" },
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
