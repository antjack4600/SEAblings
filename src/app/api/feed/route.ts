import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { roundRobinFeed } from "@/lib/equalCoverage";
import { LANGUAGES } from "@/i18n/config";
import { FEED_TRANSLATIONS, LANGUAGE_BASE } from "@/lib/feedTranslations";
import type { Post, PostTranslation } from "@/lib/types";

function parseTranslations(raw: Post["translations"]): Record<string, PostTranslation> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Record<string, PostTranslation>;
  try { return JSON.parse(raw) as Record<string, PostTranslation>; } catch { return {}; }
}

function localizePost(post: Post, lang: string) {
  let translations = parseTranslations(post.translations);
  if (Object.keys(translations).length === 0 && FEED_TRANSLATIONS[post.id]) {
    translations = FEED_TRANSLATIONS[post.id];
  }
  const chain = [lang, LANGUAGE_BASE[lang], "en"].filter(Boolean) as string[];
  let chosen: PostTranslation | undefined;
  for (const code of chain) { if (translations[code]) { chosen = translations[code]; break; } }
  const { translations: _unused, ...rest } = post;
  return { ...rest, title: chosen?.title ?? post.title, summary: chosen?.summary ?? post.summary, originalLanguage: post.language_code };
}

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("lang") ?? "en";
  const lang = LANGUAGES.some((l) => l.code === requested) ? requested : "en";
  const q = (request.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
  const country = (request.nextUrl.searchParams.get("country") || "").trim().toLowerCase();
  const kind = (request.nextUrl.searchParams.get("kind") || "").trim().toLowerCase();
  const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("limit") || 30) || 30));

  let posts = roundRobinFeed(200).map((post) => localizePost(post, lang));
  if (country) posts = posts.filter((p) => String(p.country_code || "").toLowerCase() === country);
  if (kind) posts = posts.filter((p) => String(p.kind || "").toLowerCase() === kind);
  if (q) posts = posts.filter((p) => [p.title, p.summary, p.body, p.country_code].some((v) => String(v || "").toLowerCase().includes(q)));
  return NextResponse.json(posts.slice(0, limit));
}
