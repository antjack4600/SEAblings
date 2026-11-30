// Next.js robots metadata route: serves /robots.txt for crawlers.
// Reads the request Host header (falling back to localhost:3101) so the advertised sitemap
// URL matches whichever origin is serving the app. Allows all user agents on every path and
// points them at http://<host>/sitemap.xml. Output is a MetadataRoute.Robots object; no DB
// or auth is involved, and the host-derived URL is the non-obvious constraint.
import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Host-derived sitemap URL keeps local and deployed builds consistent with the crawler.
  const host = (await headers()).get("host") ?? "localhost:3101";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `http://${host}/sitemap.xml`,
  };
}
