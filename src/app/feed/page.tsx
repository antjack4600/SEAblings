// src/app/feed/page.tsx — sign-in gate and localized community news feed.
// Signed-out users never reach the feed UI: they get a localized AuthForm sign-in gate.
// Signed-in users see the composer, the role-gated AdminBar, the story rail and carousel.
// Posts come from /api/feed?lang=... and reload when the user or language changes;
// country is a client-side filter. Auth via useAuth()/useRole(), language via
// useLanguageStore() + LANGUAGES locale for date/number formatting in the carousel.
"use client";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";
import { LANGUAGES } from "@/i18n/config";
import { useAuth } from "@/app/providers/AuthProvider";
import AuthForm from "@/components/AuthForm";
import Footer from "@/components/Footer";
import FeedCarousel from "@/components/FeedCarousel";
import ShaderBackground from "@/components/ShaderBackground";
import FeedStories from "@/components/FeedStories";
import FeedSidebar from "@/components/FeedSidebar";
import type { Post } from "@/lib/types";
import { useRole } from "@/hooks/useRole";
import PostComposer from "@/components/PostComposer";
import AdminBar from "@/components/AdminBar";

export default function FeedPage() {
  const { user, loading: authLoading } = useAuth();
  const { role, isAdmin } = useRole();
  const { lang } = useLanguageStore();
  const m = t(lang);
  const locale = LANGUAGES.find((l) => l.code === lang)?.locale ?? "en-US"; // carousel date/number locale
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState<string | null>(null);
  const visiblePosts = country
    ? posts.filter((post) => post.country_code.toLowerCase() === country.toLowerCase())
    : posts;

  async function onSignOut() {
    try {
      await signOut(getFirebaseAuth());
    } finally {
      window.location.replace("/");
    }
  }

  useEffect(() => {
    // Reload posts when auth or language changes; signed out, the gate below renders instead.
    if (!user) return;
    reloadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, lang]);

  async function reloadFeed() {
    const controller = new AbortController();
    setLoading(true);
    try {
      const response = await fetch(`/api/feed?lang=${encodeURIComponent(lang)}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`feed request failed: ${response.status}`);
      const data: unknown = await response.json();
      setPosts(Array.isArray(data) ? (data as Post[]) : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
    // Note: this cleanup is returned from an async function, so it never becomes an effect
    // cleanup — cancellation is best-effort only. Left as-is (no logic changes made here).
    return () => controller.abort();
  }

  // While Firebase restores a persisted session, show a neutral placeholder (not the
  // sign-in form) so a signed-in user is not asked to sign in again on reload/restart.
  if (authLoading) {
    return (
      <main className="min-h-full flex items-center justify-center px-4 py-12">
        <p className="text-sm text-foreground/60" role="status" aria-live="polite">{m.loading}</p>
      </main>
    );
  }

  // Auth gate: this early return replaces the whole feed with a localized sign-in form.
  if (!user) {
    return (
      <main className="min-h-full flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">{m.signinTitle}</h1>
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
        <div className="feed-shell mx-auto">
          <FeedSidebar country={country} onSelectCountry={setCountry} onSignOut={onSignOut} />
          <div className="feed-main space-y-4">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-foreground">{m.feedTitle}</h1>
            </header>
            {/* Stories rail — horizontally scrollable ASEAN flag chips, centred above the posts. */}
            <FeedStories />
            {country ? (
              <p className="feed-filter-note" role="status">
                Showing stories from <strong>{country}</strong> · use the sidebar to clear the filter.
              </p>
            ) : null}
            {user ? (
              <div id="create-post">
                <PostComposer onPosted={() => void reloadFeed()} />
              </div>
            ) : null}
            {/* Admin controls are role-gated via useRole(), independent of being signed in. */}
            {isAdmin ? (
              <div id="admin-controls">
                <AdminBar />
              </div>
            ) : null}
            {loading ? (
              <ul aria-label={m.loading} className="feed-skeleton">
                {[0, 1, 2, 3].map((i) => (
                  <li key={i} className="feed-skeleton-card" aria-hidden="true" />
                ))}
              </ul>
            ) : visiblePosts.length === 0 ? (
              <p className="text-sm text-foreground/60">{m.feedEmpty}</p>
            ) : (
              <FeedCarousel posts={visiblePosts} locale={locale} lang={lang} originalLabel={m.feedOriginal} />
            )}
            <Footer />
          </div>
        </div>
      </main>
      {/* Floating logo — a gentle bob like the landing page, sitting near the top right. */}
      <div className="feed-floating" aria-hidden="true">
        <img src="/SEAb lings_Only_logo.svg" alt="" aria-hidden="true" width={96} height={96} className="logo-float feed-logo" />
      </div>
    </>
  );
}
