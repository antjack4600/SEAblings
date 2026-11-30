"use client";
// src/components/FeedSidebar.tsx — the feed's navigation sidebar.
// Wide screens get an always-visible sidebar; narrow screens get the same
// links behind a Menu button that opens a native modal <dialog> drawer.
// Props: selected `country`, `onSelectCountry`, and `onSignOut`. State is the
// drawer `open` flag plus dialog/close-button refs; useRole gates the admin link,
// and labels/locales come from useLanguageStore, t(lang), and LANGUAGES.
// Non-obvious: the same links render twice (static aside + modal dialog), with a
// `prefix` keeping LanguageSwitcher IDs unique, and the dialog follows React state.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripFlags } from "@/components/AseanFlags";
import LanguageSwitcher from "@/i18n/LanguageSwitcher";
import { useLanguageStore } from "@/i18n/store";
import { t } from "@/i18n/t";
import { LANGUAGES } from "@/i18n/config";
import { useRole } from "@/hooks/useRole";

type Props = {
  country: string | null;
  onSelectCountry: (code: string | null) => void;
  onSignOut: () => void;
};

export default function FeedSidebar({ country, onSelectCountry, onSignOut }: Props) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const { lang } = useLanguageStore();
  const { role, isAdmin } = useRole();
  const m = t(lang);
  const locale = LANGUAGES.find((l) => l.code === lang)?.locale ?? "en-US";
  let displayNames: Intl.DisplayNames | null = null;
  try {
    displayNames = new Intl.DisplayNames([locale], { type: "region" });
  } catch {
    displayNames = null;
  }
  const regionName = (code: string) => displayNames?.of(code) ?? code;

  // Keep the native <dialog> state in sync with React; Esc also fires onClose.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function openDrawer() {
    setOpen(true);
    requestAnimationFrame(() => closeRef.current?.focus());
  }
  function closeDrawer() {
    setOpen(false);
  }

  // `prefix` keeps the two LanguageSwitcher instances' label ids unique.
  function content(prefix: string) {
    const link = (href: string, label: string) => {
      const active = pathname === href;
      return (
        <li key={href}>
          <Link
            href={href}
            className={`feed-sidebar-link${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={closeDrawer}
          >
            {label}
          </Link>
        </li>
      );
    };
    return (
      <>
        <div className="feed-sidebar-head">
          <LanguageSwitcher id={`feed-sidebar-language-${prefix}`} />
          <p style={{ fontSize: "0.7rem", color: "var(--ink-soft)", margin: "0.35rem 0 0", textTransform: "capitalize" }}>
            Role: {isAdmin ? "admin" : role}
          </p>
        </div>
        <nav aria-label="Feed sidebar" className="feed-sidebar-nav">
          <ul className="feed-sidebar-links">
            {link("/feed", m.feedTitle)}
            <li>
              <a href="#create-post" className="feed-sidebar-link" onClick={closeDrawer}>
                Create post
              </a>
            </li>
            {isAdmin ? (
              <li>
                <a href="#admin-controls" className="feed-sidebar-link" onClick={closeDrawer}>
                  Admin controls
                </a>
              </li>
            ) : null}
            {link("/profile", m.footerProfile)}
            {link("/suggestions", m.footerSuggestions)}
            {link("/settings", m.footerSettings)}
            {link("/about", m.footerAbout)}
            {link("/contact", m.footerContact)}
          </ul>
          <div className="feed-sidebar-section">
            <h2 className="feed-sidebar-heading">{m.storiesLabel ?? "Explore by country"}</h2>
            <div className="feed-sidebar-flags" role="group" aria-label="Filter stories by country">
              {stripFlags.map((region) => (
                <button
                  key={region.region}
                  type="button"
                  className={`feed-sidebar-flag${country === region.region ? " is-active" : ""}`}
                  title={regionName(region.region)}
                  aria-label={regionName(region.region)}
                  aria-pressed={country === region.region}
                  onClick={() => {
                    // Re-pressing the active flag clears the country filter.
                    onSelectCountry(country === region.region ? null : region.region);
                    closeDrawer();
                  }}
                >
                  {region.flag}
                </button>
              ))}
            </div>
            {country ? (
              <button type="button" className="feed-sidebar-clear" onClick={() => onSelectCountry(null)}>
                {regionName(country)} · Clear filter
              </button>
            ) : null}
          </div>
        </nav>
        <button type="button" className="feed-sidebar-signout" onClick={onSignOut}>Sign out</button>
      </>
    );
  }

  return (
    <>
      <aside className="feed-sidebar feed-sidebar-static" aria-label="Feed navigation">
        {content("static")}
      </aside>
      <button type="button" className="feed-sidebar-open" aria-controls="feed-sidebar-drawer" aria-expanded={open} onClick={openDrawer}>
        <span aria-hidden="true">☰</span> Menu
      </button>
      <dialog
        ref={dialogRef}
        id="feed-sidebar-drawer"
        className="feed-sidebar feed-sidebar-drawer"
        aria-label="Feed navigation"
        onClose={closeDrawer}
        onClick={(event) => {
          // Backdrop click (not dialog content) closes the drawer.
          if (event.target === event.currentTarget) closeDrawer();
        }}
      >
        <button ref={closeRef} type="button" className="feed-sidebar-close" aria-label="Close menu" onClick={closeDrawer}>×</button>
        {content("drawer")}
      </dialog>
    </>
  );
}
