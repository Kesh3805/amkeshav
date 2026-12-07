import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every route is content known at build time, so the whole site exports as static files.
  output: "export",
  // Set when the export is served from a subpath, e.g. a GitHub Pages project preview.
  basePath: process.env.BASE_PATH || undefined,
  // Client code builds asset URLs from this, so public/ files resolve under the same subpath.
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "" },
  trailingSlash: true,
  images: { unoptimized: true },
  // Upgrade reminders and `next upgrade --agent` follow security releases only.
  experimental: { agentUpgrade: "security" },
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
