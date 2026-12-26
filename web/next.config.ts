import type { NextConfig } from "next";

/**
 * Pages live in app/[lang]. The visitor never sees /en, /hi or /mr in the address: the host picks the folder from the
 * "lang" cookie, so a saved page is sent without running any code.
 */
const cookie = (value: string) => ({ type: "cookie" as const, key: "lang", value });
const langs = [
  { to: "/hi", has: [cookie("hi")] },
  { to: "/mr", has: [cookie("mr")] },
  { to: "/en", missing: [cookie("(hi|mr)")] },
];
const rewrites = {
  // the home page goes first: Vercel turns a preload of "/" into "/index" before afterFiles rules run, which then finds nothing
  beforeFiles: langs.map(({ to, ...when }) => ({ source: "/", destination: to, ...when })),
  // everything else after real files, /api and /auth
  afterFiles: [
    { source: "/:lang(en|hi|mr)", destination: "/:lang" }, // home, already done above: do not add the language twice
    ...langs.map(({ to, ...when }) => ({ source: "/:path+", destination: `${to}/:path+`, ...when })),
  ],
  fallback: [],
};

const nextConfig: NextConfig = {
  experimental: { globalNotFound: true },
  rewrites: async () => rewrites,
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
