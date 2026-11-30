// Serves the localised community feed: GET /api/feed?lang=<code> returns up to 30 posts.
// The requested language is validated against LANGUAGES (falling back to English), then
// roundRobinFeed() in @/lib/equalCoverage applies equal country coverage and localizePost()
// swaps title/summary for the best available translation (requested lang -> base -> en).
// Authored FEED_TRANSLATIONS/LANGUAGE_BASE fallbacks cover rows not yet seeded with
// translations. Output is a JSON array with translations stripped and originalLanguage set.
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { roundRobinFeed } from "@/lib/equalCoverage";
import { LANGUAGES } from "@/i18n/config";
import { FEED_TRANSLATIONS, LANGUAGE_BASE } from "@/lib/feedTranslations";
import type { Post, PostTranslation } from "@/lib/types";

function parseTranslations(raw: Post["translations"]): Record<string, PostTranslation> {
  if (!raw) return {};
  if (typeof raw === "object") return raw as Record<string, PostTranslation>;
  try {
    return JSON.parse(raw) as Record<string, PostTranslation>;
  } catch {
    return {};
  }
}

function localizePost(post: Post, lang: string) {
  let translations = parseTranslations(post.translations);
  // Authored translations live in code. Use them when a row has not been
  // seeded yet (e.g. an older database or a stale build cache) so switching
  // language always changes the headline instead of silently falling back.
  if (Object.keys(translations).length === 0 && FEED_TRANSLATIONS[post.id]) {
    translations = FEED_TRANSLATIONS[post.id];
  }
  const chain = [lang, LANGUAGE_BASE[lang], "en"].filter(Boolean) as string[];
  let chosen: PostTranslation | undefined;
  for (const code of chain) {
    if (translations[code]) {
      chosen = translations[code];
      break;
    }
  }
  const { translations: _unused, ...rest } = post;
  return {
    ...rest,
    title: chosen?.title ?? post.title,
    summary: chosen?.summary ?? post.summary,
    originalLanguage: post.language_code,
  };
}

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("lang") ?? "en";
  // Only configured language codes are accepted; unknown values fall back to English.
  const lang = LANGUAGES.some((l) => l.code === requested) ? requested : "en";
  // Equal-coverage round robin keeps any single country from dominating the 30 posts.
  const posts = roundRobinFeed(30).map((post) => localizePost(post, lang));
  return NextResponse.json(posts);
}
