import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=1 produces a fully static export in ./out for GitHub Pages, served under /<repo>.
 * The normal build (Vercel or `next start`) is unchanged.
 */
const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? process.env.PAGES_BASE_PATH ?? "/vertex-website" : undefined;

const nextConfig: NextConfig = {
  // Static export can't use Partial Prerendering, so the Pages build turns cacheComponents off.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  ...(pages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
        // prepare.tsx removes route modules some tests import; the regular build still type-checks.
        typescript: { ignoreBuildErrors: true },
      }
    : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath ?? "", NEXT_PUBLIC_BUILD_YEAR: String(new Date().getFullYear()) },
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
