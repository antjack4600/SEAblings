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
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string>("all");
  const visiblePosts = posts;

  async function onSignOut() {
    try {
      await signOut(getFirebaseAuth());
    } finally {
      window.location.replace("/");
    }
  }

  useEffect(() => {
    // Reload posts when auth/language/filters change; signed out, the gate below renders instead.
    if (!user) return;
    const timer = setTimeout(() => { void reloadFeed(); }, query ? 250 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, lang, country, kind, query]);

  async function reloadFeed() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ lang });
      if (country) params.set("country", country);
      if (kind && kind !== "all") params.set("kind", kind);
      if (query.trim()) params.set("q", query.trim());
      const response = await fetch(`/api/feed?${params.toString()}`);
      if (!response.ok) throw new Error(`feed request failed: ${response.status}`);
      const data: unknown = await response.json();
      setPosts(Array.isArray(data) ? (data as Post[]) : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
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
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center" aria-label="Feed filters">
              <label className="flex-1">
                <span className="sr-only">Search posts</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search posts, countries, topics..."
                  className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
                />
              </label>
              <label>
                <span className="sr-only">Post type</span>
                <select value={kind} onChange={(e) => setKind(e.target.value)} className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground">
                  <option value="all">All types</option>
                  <option value="text">Text</option>
                  <option value="video">Video</option>
                  <option value="poll">Poll</option>
                </select>
              </label>
              {(country || query || kind !== "all") && (
                <button type="button" onClick={() => { setCountry(null); setQuery(""); setKind("all"); }} className="rounded-md border border-border px-3 py-2 text-sm text-foreground/80 hover:bg-card">
                  Clear filters
                </button>
              )}
            </div>
            {/* Stories rail — horizontally scrollable ASEAN flag chips, centred above the posts. */}
            <FeedStories />
            {country ? (
              <p className="feed-filter-note" role="status">
                Showing stories from <strong>{country}</strong>.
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
