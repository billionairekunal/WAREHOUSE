import type { NextConfig } from "next";

/**
 * Pages live in app/[lang]. The visitor never sees /en, /hi or /mr in the address: the host picks the folder from the
 * "lang" cookie, so a saved page is sent without running any code. afterFiles: real files, /api and /auth win.
 */
const byLang = [
  { source: "/:path*", has: [{ type: "cookie" as const, key: "lang", value: "hi" }], destination: "/hi/:path*" },
  { source: "/:path*", has: [{ type: "cookie" as const, key: "lang", value: "mr" }], destination: "/mr/:path*" },
  { source: "/:path*", missing: [{ type: "cookie" as const, key: "lang", value: "(hi|mr)" }], destination: "/en/:path*" },
];

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  rewrites: async () => ({ beforeFiles: [], afterFiles: byLang, fallback: [] }),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "qkawagzbiuksmklayidn.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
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
