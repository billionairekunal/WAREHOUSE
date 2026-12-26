import type { NextConfig } from "next";

/**
 * Pages live in app/[lang]. The visitor never sees /en, /hi or /mr in the address: the host picks the folder from the
 * "lang" cookie, so a saved page is sent without running any code. afterFiles: real files, /api and /auth win.
 */
const cookie = (value: string) => ({ type: "cookie" as const, key: "lang", value });
const byLang = [
  { to: "/hi", has: [cookie("hi")] },
  { to: "/mr", has: [cookie("mr")] },
  { to: "/en", missing: [cookie("(hi|mr)")] },
].flatMap(({ to, ...when }) => [
  { source: "/", destination: to, ...when }, // on its own: "/:path*" would give "/en/", and preloading that fails on Vercel
  { source: "/:path+", destination: `${to}/:path+`, ...when },
]);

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
