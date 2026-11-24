// src/app/feed/page.tsx — sign-in gate and localized community news feed.
"use client";
import { useEffect, useState } from "react";
import { getAuth, signOut } from "firebase/auth";
import { getFirebaseApp } from "@/firebase";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";
import { LANGUAGES } from "@/i18n/config";
import { useAuth } from "@/app/providers/AuthProvider";
import LanguageSwitcher from "@/i18n/LanguageSwitcher";
import AuthForm from "@/components/AuthForm";
import Footer from "@/components/Footer";
import PostCard from "@/components/PostCard";
import AseanFlags from "@/components/AseanFlags";
import ShaderBackground from "@/components/ShaderBackground";
import FeedStories from "@/components/FeedStories";
import type { Post } from "@/lib/types";

export default function FeedPage() {
  const { user } = useAuth();
  const { lang } = useLanguageStore();
  const m = t(lang);
  const locale = LANGUAGES.find((l) => l.code === lang)?.locale ?? "en-US";
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  async function onSignOut() {
    try {
      await signOut(getAuth(getFirebaseApp()));
    } finally {
      window.location.replace("/");
    }
  }

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    fetch(`/api/feed?lang=${encodeURIComponent(lang)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`feed request failed: ${response.status}`);
        return response.json();
      })
      .then((data: unknown) => {
        if (!active) return;
        setPosts(Array.isArray(data) ? (data as Post[]) : []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setPosts([]);
        setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [user, lang]);

  if (!user) {
    return (
      <main className="min-h-full flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-foreground">{m.signinTitle}</h1>
            <LanguageSwitcher />
          </div>
          <p className="text-sm text-foreground/60 mb-6">{m.signinSubtitle}</p>
          <AuthForm title={m.signinTitle} />
          <Footer />
        </div>
      </main>
    );
  }

  return (
    <>
      <ShaderBackground />
      <main data-feed className="min-h-full px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-foreground">{m.feedTitle}</h1>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[36px] rounded-md border border-border px-3 text-xs font-medium text-foreground/80 hover:bg-card"
            >
              Sign out
            </button>
          </div>
        </header>
        {/* Stories rail — horizontally scrollable ASEAN flag chips. */}
        <FeedStories />
        {/* Hero strip — the ASEAN flag row sits under the header like a strip of stars. */}
        <div data-feed-hero className="feed-hero">
          <AseanFlags />
        </div>
        {loading ? (
          <ul aria-label={m.loading} className="feed-skeleton">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="feed-skeleton-card" aria-hidden="true" />
            ))}
          </ul>
        ) : posts.length === 0 ? (
          <p className="text-sm text-foreground/60">{m.feedEmpty}</p>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              locale={locale}
              originalLabel={m.feedOriginal}
            />
          ))
        )}
        <Footer />
      </div>
    </main>
      {/* Floating logo — a gentle bob like the landing page, sitting near the top right. */}
      <div className="feed-floating" aria-hidden="true">
        <img src="/SEAb lings_Only_logo.svg" alt="" width={96} height={96} className="logo-float feed-logo" />
      </div>
    </>
  );
}
