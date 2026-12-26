import type { MetadataRoute } from "next";

/** Search engines may read every public page; private pages are not worth their time (or ours). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/admin", "/api/", "/auth/", "/dashboard", "/login", "/onboarding", "/preview/", "/saved", "/signup"] } };
}
