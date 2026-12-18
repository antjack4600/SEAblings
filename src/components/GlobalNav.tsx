// src/components/GlobalNav.tsx — site-wide top bar plus a mobile-only bottom nav.
// No props; the `user` from useAuth switches between Log out and Sign in. Firebase
// signOut is followed by a full-page redirect to "/" so auth-derived UI rebuilds
// cleanly. Labels are hardcoded (no i18n here) and links use next/link.
// Non-obvious: desktop links are hidden below sm and replaced by a fixed bottom
// nav, with a spacer so page content is not covered; glyphs are aria-hidden and
// the nav landmarks carry accessible names.
"use client";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { useAuth } from "@/app/providers/AuthProvider";

export default function GlobalNav() {
  const { user } = useAuth();

  async function handleLogout() {
    try {
      await signOut(getFirebaseAuth());
    } catch {
      /* ignore */
    }
    // Full reload (not router.push) guarantees auth-derived UI is rebuilt cleanly.
    window.location.href = "/";
  }

  // Desktop links use hidden sm:flex; below sm the fixed bottom nav takes over.
  return (
    <>
      {/* Top bar: visible on all sizes, but on mobile we keep it compact.
          Right padding reserves space for the fixed language/color buttons (top-right). */}
      <div className="relative z-30 flex items-center justify-between px-4 py-3 pr-[108px] border-b border-border/50">
        <Link href="/" className="flex items-center gap-2" aria-label="Go to home">
          <img src="/SEAb lings_Only_logo.svg" alt="SEAblings Only home" width={36} height={36} className="h-9 w-9 rounded-md object-cover" />
        </Link>
        <div className="hidden sm:flex items-center gap-2 flex-wrap justify-end">
          <Link
            href="/"
            className="min-h-[40px] rounded-md border border-accent px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10"
          >
            Home
          </Link>
          <Link
            href="/feed"
            className="min-h-[40px] rounded-md border border-accent px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10"
          >
            Feed
          </Link>
          <Link
            href="/profile"
            className="min-h-[40px] rounded-md border border-accent px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10"
          >
            Profile
          </Link>
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] rounded-md bg-accent px-3 py-2 text-sm font-medium text-background hover:bg-accent/90"
            >
              Log out
            </button>
          ) : null}
        </div>
        <div className="flex sm:hidden items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] rounded-md bg-accent px-3 py-2 text-sm font-medium text-background hover:bg-accent/90"
            >
              Log out
            </button>
          ) : (
            <Link href="/" className="text-sm text-accent underline">Sign in</Link>
          )}
        </div>
      </div>
      {/* Bottom nav: mobile only (familiar feed-app pattern) */}
      <nav aria-label="Primary" className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Link href="/" className="flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 px-3 py-1 text-xs text-foreground/85 hover:text-foreground">
            <span className="text-lg leading-none" aria-hidden="true">⌂</span>
            <span>Home</span>
          </Link>
          <Link href="/feed" className="flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 px-3 py-1 text-xs text-foreground/85 hover:text-foreground">
            <span className="text-lg leading-none" aria-hidden="true">📰</span>
            <span>Feed</span>
          </Link>
          <Link href="/profile" className="flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 px-3 py-1 text-xs text-foreground/85 hover:text-foreground">
            <span className="text-lg leading-none" aria-hidden="true">👤</span>
            <span>Profile</span>
          </Link>
        </div>
      </nav>
      {/* Spacer so content isn't hidden behind bottom nav on mobile */}
      <div className="sm:hidden h-20" aria-hidden="true" />
    </>
  );
}
