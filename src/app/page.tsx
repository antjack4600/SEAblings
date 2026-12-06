// src/app/page.tsx — SEAblings Only landing page: a single-screen sign-in entry.
// Everything a visitor needs to sign in is visible without scrolling.
// Signed-out visitors get AuthForm (sign in / create account); signed-in visitors get
// an "Open Feed" shortcut and sign-out instead (the only auth gate here is a UI swap).
// Language comes from the i18n store via useLanguageStore()/t(), auth from useAuth().
// The feed is linked at /feed, but the real sign-in gate is implemented in feed/page.tsx.
"use client";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";
import { useAuth } from "@/app/providers/AuthProvider";
import LanguageSwitcher from "@/i18n/LanguageSwitcher";
import AuthForm from "@/components/AuthForm";
import ShaderBackground from "@/components/ShaderBackground";
import AseanFlags from "@/components/AseanFlags";
import AppStoreBadges from "@/components/AppStoreBadges";
import Footer from "@/components/Footer";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const { lang } = useLanguageStore();
  const m = t(lang); // translated message bundle for the active language
  const [visualHeight, setVisualHeight] = useState<number | null>(null);

  async function onSignOut() {
    try {
      await signOut(getFirebaseAuth());
    } finally {
      // Full reload clears every client-side cache/state tied to the previous user.
      window.location.reload();
    }
  }

  // iOS Safari does not resize dvh for the virtual keyboard. When the visual
  // viewport shrinks, cap the shell to it and let the form scroll into reach.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const covered = window.innerHeight - vv.height;
      setVisualHeight(covered > 120 ? Math.round(vv.height) : null);
    };
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);

  return (
    <main
      id="main-content"
      style={visualHeight !== null ? { height: `${visualHeight}px` } : undefined}
      className="relative z-10 flex h-dvh flex-col overflow-x-hidden overflow-y-auto px-4 py-3 sm:px-6 sm:py-5"
    >
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-card focus:px-2 focus:py-1 focus:text-sm focus:text-foreground"
      >
        {m.skipToMain}
      </a>
      <ShaderBackground />

      <header className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <img
            src="/SEAb lings_Only_logo.svg"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-md object-cover"
          />
          <span className="truncate text-sm font-semibold text-foreground/80 sm:text-base">
            {m.landingTitle}
          </span>
        </div>
      </header>

      <section className="flex min-h-0 flex-1 justify-center">
        <div className="my-auto w-full max-w-md rounded-xl border border-border bg-card/75 p-4 shadow-xl backdrop-blur-sm sm:p-6">
          <img
            src="/SEAb lings_Only_logo.svg"
            alt=""
            width={84}
            height={84}
            className="landing-logo logo-float mx-auto mb-2 h-[60px] w-[60px] rounded-xl object-cover sm:h-[84px] sm:w-[84px]"
          />
          <h1 className="enter-stagger grad-text text-center text-3xl font-black leading-tight sm:text-4xl">
            {m.landingTitle}
          </h1>
          <p data-landing-tagline className="enter-stagger delay-1 mt-2 text-center text-sm leading-snug text-foreground/75 sm:text-base">
            {m.landingTagline}
          </p>
          <AseanFlags />
          <div className="mt-3 flex justify-center">
            <LanguageSwitcher id="language-switcher-hero" />
          </div>
          <p className="enter-stagger delay-2 landing-mission mt-2 line-clamp-2 text-center text-xs leading-snug text-foreground/60 sm:text-sm">
            {m.mission}
          </p>
          <p className="landing-extra mt-3 text-center text-[11px] leading-snug text-foreground/55 sm:text-xs">
            Reporting from Indonesia, Malaysia, Thailand, Vietnam, Myanmar, Laos, Cambodia,
            the Philippines, Brunei and East Timor. Pick one of 17 languages and the feed
            follows you, with translation between members so a story from Manila can be
            discussed in Jakarta. Reading is free and there is no advertising. Explore the{" "}
            <a href="/feed" className="text-gold underline hover:text-gold/90">community feed</a>{" "}
            and our <a href="/about" className="text-gold underline hover:text-gold/90">about</a>{" "}
            page, or send a{" "}
            <a href="/suggestions" className="text-gold underline hover:text-gold/90">suggestion</a>.
            Comments are open to members, and Anthony reviews each suggestion before a story
            goes live. The discussion continues across the region every day.
          </p>
          {/* Auth-dependent swap: members get a feed shortcut, guests get the sign-in form.
              While Firebase restores a persisted session, show a neutral placeholder so a
              signed-in member is not shown the sign-in form again on reload/restart. */}
          <div className="enter-stagger delay-3 mt-5">
            {loading ? (
              <p className="text-center text-sm text-foreground/60" role="status" aria-live="polite">{m.loading}</p>
            ) : user ? (
              <div className="text-center space-y-3">
                <p className="text-foreground/80">You’re signed in.</p>
                <a href="/feed" className="inline-block rounded-md bg-accent px-6 py-3 font-medium text-background hover:bg-accent/90">Open Feed</a>
                <div>
                  <button type="button" onClick={onSignOut} className="text-sm text-gold underline hover:opacity-80">Sign out</button>
                </div>
              </div>
            ) : (
              <AuthForm />
            )}
          </div>
        </div>
      </section>

      {/* Keep the footer band above the hero card in the stacking order so any
          residual card overflow can never cover the footer links. */}
      <div className="relative z-20 flex shrink-0 flex-col items-center gap-2 pt-1">
        <div className="landing-badges">
          <AppStoreBadges />
        </div>
        <div className="landing-footer w-full">
          <Footer />
        </div>
      </div>
    </main>
  );
}
