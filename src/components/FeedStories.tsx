"use client";
// src/components/FeedStories.tsx — top "stories" rail on the feed page.
// A horizontally scrollable strip of the 11 ASEAN flag chips.
import { ASEAN, stripFlags } from "@/components/AseanFlags";
import { useLanguageStore } from "@/i18n/store";
import { t } from "@/i18n/t";
import { LANGUAGES } from "@/i18n/config";

export default function FeedStories() {
  const { lang } = useLanguageStore();
  const m = t(lang);
  const locale = LANGUAGES.find((l) => l.code === lang)?.locale ?? "en-US";
  let displayNames: Intl.DisplayNames | null = null;
  try {
    displayNames = new Intl.DisplayNames([locale], { type: "region" });
  } catch {
    displayNames = null;
  }
  return (
    <div className="feed-stories" data-feed-stories>
      <span className="feed-stories-label">{m.storiesLabel ?? "Stories"}</span>
      <div className="feed-stories-rail" data-feed-rail>
        {stripFlags.map((region) => (
          <span
            key={region.region}
            className="asean-chip feed-story-chip"
            title={displayNames?.of(region.region) ?? region.region}
            data-story-flag={region.region}
          >
            {region.flag}
          </span>
        ))}
      </div>
    </div>
  );
}
