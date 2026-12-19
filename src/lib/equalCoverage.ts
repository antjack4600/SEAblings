/**
 * equalCoverage.ts — fair feed interleaving across ASEAN countries.
 * Responsibility: derive the covered ASEAN countries from LANGUAGES and build a
 * round-robin feed so no single country dominates the first page of posts.
 * Exported API: UNIQUE_COUNTRIES, roundRobinFeed(limit?).
 * Invariants: one post per country per pass; posts whose country_code is outside
 * UNIQUE_COUNTRIES are preserved and prepended (newest first), never dropped;
 * the final list is capped at `limit`.
 */
import type { Post } from "./types";
import { getDb } from "./db";
import { LANGUAGES } from "./languages";

// Equal per-ASEAN-country coverage (plan §4).
// Derived from the language list: each language maps to one of the ASEAN countries.
export const UNIQUE_COUNTRIES: string[] = [...new Set(LANGUAGES.map((l) => l.country))];

// Round-robin: return the newest posts spread evenly across the ASEAN countries,
// so each country gets an equal share of the feed (plan §4).
export function roundRobinFeed(limit = 30): Post[] {
  const rows = getDb()
    .prepare("SELECT * FROM posts WHERE COALESCE(hidden,0)=0 ORDER BY created_at DESC")
    .all() as Array<Record<string, unknown>>;
  const parsed = rows.map((r) => ({
    ...r,
    poll_options: r.poll_options ? JSON.parse(String(r.poll_options)) : undefined,
    poll_votes: r.poll_votes ? JSON.parse(String(r.poll_votes)) : undefined,
  })) as unknown as Post[];
  const byCountry = new Map<string, Post[]>();
  // Posts outside the ASEAN country list must never vanish silently: user-created
  // posts (and imported content) can carry other country codes. Keep them in a
  // separate bucket and prepend them below so authors always see their own posts.
  const otherCountryPosts: Post[] = [];
  for (const p of parsed) {
    if (!UNIQUE_COUNTRIES.includes(p.country_code)) {
      otherCountryPosts.push(p);
      continue;
    }
    const list = byCountry.get(p.country_code) ?? [];
    list.push(p);
    byCountry.set(p.country_code, list);
  }
  const result: Post[] = [];
  // Outer loop takes one post per country until the limit is reached. `before`
  // guards termination: a pass that adds nothing means all buckets are empty,
  // so break instead of spinning forever.
  for (;;) {
    const before = result.length;
    for (const c of UNIQUE_COUNTRIES) {
      const list = byCountry.get(c) ?? [];
      const next = list.shift();
      if (next) result.push(next);
      if (result.length >= limit) break;
    }
    if (result.length >= limit || result.length === before) break;
  }
  // Prepend non-ASEAN posts (newest first from the query above) so user posts
  // appear at the top of the feed instead of being dropped by the country filter.
  return [...otherCountryPosts, ...result].slice(0, limit);
}
