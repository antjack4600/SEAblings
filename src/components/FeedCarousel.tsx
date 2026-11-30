"use client";
// src/components/FeedCarousel.tsx — TikTok-style story carousel: one story at a
// time, full-width; user advances with arrows (or buttons). Language flips the
// whole screen because posts refetch and the index resets on posts change.
// Props: filtered `posts`, a formatting `locale`, active `lang`, and `originalLabel`.
// Only `index` plus two refs (swipe start, reset key) are stateful; i18n arrives as
// a prop, and auth is not used here — the parent owns feed fetching and filtering.
import { useCallback, useEffect, useRef, useState } from "react";
import PostCard from "@/components/PostCard";
import type { Post } from "@/lib/types";

export default function FeedCarousel({
  posts,
  locale,
  lang,
  originalLabel,
}: {
  posts: Post[];
  locale: string;
  lang: string;
  originalLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const swipeStartXRef = useRef<number | null>(null);
  const lastKeyRef = useRef<string | null>(null);
  const atLast = index >= posts.length - 1;

  // Reset the carousel whenever the language or the feed contents change
  // (e.g. after a language switch refetches the posts), so the first story
  // shows again and the whole screen flips together.
  useEffect(() => {
    const key = `${lang}:${posts.map((p) => p.id).join(",")}`;
    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key;
      setIndex(0);
    }
  }, [posts, lang]);

  const step = useCallback((delta: number) => {
    setIndex((i) => {
      const next = i + delta;
      // Clamp keeps the index in range even if posts shrink after a refilter.
      return Math.min(Math.max(next, 0), Math.max(posts.length - 1, 0));
    });
  }, [posts.length]);

  // Arrow keys advance while the carousel is mounted.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  if (posts.length === 0) return null;
  const post = posts[index];
  // Screen-reader summary for the dot group, built from the active post's title.
  const ariaLabel = `Story ${index + 1} of ${posts.length}: ${post.title ?? ""}`;

  // Swipe: drag left on the carousel to go next, drag right to go prev.
  // (Buttons and arrows below do the same for mouse/keyboard.)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest("button")) return;
    swipeStartXRef.current = e.clientX;
  };
  const handlePointerUp = (e: React.PointerEvent) => {
    const start = swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (start === null) return;
    const delta = e.clientX - start;
    if (Math.abs(delta) > 50) step(delta > 0 ? -1 : 1);
  };

  // aria-live on the root announces each newly shown story to screen readers.
  return (
    <div
      className="feed-carousel"
      data-feed-carousel
      aria-live="polite"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <div className="feed-carousel-card">
        <PostCard post={post} locale={locale} originalLabel={originalLabel} />
      </div>
      <div className="feed-carousel-bar">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={index === 0}
          aria-label="Previous story"
          className="feed-carousel-btn"
        >
          ← Previous
        </button>
        <span className="feed-carousel-dots" aria-label={ariaLabel}>
          {posts.map((p, i) => (
            <i
              key={p.id}
              className={i === index ? "feed-dot on" : "feed-dot"}
              aria-hidden="true"
              aria-label={`Story ${i + 1} of ${posts.length}${i === index ? ", current" : ""}`}
            />
          ))}
        </span>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={atLast}
          aria-label="Next story"
          className="feed-carousel-btn"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
