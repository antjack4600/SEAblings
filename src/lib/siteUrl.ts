/**
 * siteUrl.ts — shared site constants for absolute URLs and branding.
 * Responsibility: provide the canonical public base URL and site name used by
 * sitemap, robots.txt, security.txt and page metadata.
 * Exported API: SITE_URL, SITE_NAME.
 * Invariants: SITE_URL comes from NEXT_PUBLIC_SITE_URL at build time and falls back
 * to http://localhost:3101 for local dev; no trailing-slash normalization here.
 */
// Site constants — base URL used by sitemap, robots.txt, security.txt and metadata.
// NEXT_PUBLIC_SITE_URL is inlined at build time; the fallback keeps metadata and
// sitemap generation working in local dev before any env var is configured.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3101";
export const SITE_NAME = "SEAblings Only";
