# Feed Visual Pop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (this run).

**Goal:** Make `/feed` look more visually appealing ("pop") while keeping it consistent with the rest of the app — icons on the sides, hover/space, a hero strip with the ASEAN flag row, and a guarantee that changing the language changes the UI and every post on screen.

**Architecture:** Components stay in their files. New presentational logic (time ago via `Intl.RelativeTimeFormat`) stays out of translations so we don't have to add 17 catalogs. The feed re-fetches on language change already (verified); I'll re-verify it after the visual changes.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, app CSS vars (`--gold`, `--card`, `--accent`).

**Spec:** Approved in conversation (cards get icon strip — country flag + language badge + letter avatar + reaction/comment icon + time ago; feed page gets hero strip with AseanFlags + wider card spacing + skeletons while loading).

## Global Constraints

- All work in `/home/anthony/Desktop/ASEAN News Feed App/app` on branch `main` (ahead of origin).
- Serve + browser re-test on `http://localhost:3000` (dev) after each step; commit after each passing step.

## Review Focus

- Language uniformity: when the language changes, the page title, feed header, every post title/summary/original badge, and the new icons must all flip at once.
- Visual only: no behavior regressions — post cards must still render `title`, `summary`, `country_code`, `created_at`, and embed `Comments`.

---

### Task 1: Rework `PostCard` — icon strip + typography

**Files:**
- Modify: `src/components/PostCard.tsx`

- [ ] **Step 1:** Read current `PostCard.tsx`.
- [ ] **Step 2:** Rewrite `PostCard` to render:
  - `data-post-card` article, `data-feed-card` container class (for spacing in the feed)
  - A small "icon row" on the side/top: letter avatar (first letter of the user, from `user.displayName`), country flag emoji + language badge (locale region name via `Intl.DisplayNames`).
  - Title (`data-post-title`), summary, media, footer row with a comment icon and a "x minutes/hours ago" computed with `Intl.RelativeTimeFormat` from `post.created_at`.
  - Keep passing the same props (`post`, `locale`, `originalLabel`) and keep `data-post-original` and `Comments` usage unchanged.
- [ ] **Step 3:** Commit (`feat: feed cards with icon strip — avatar, flag, language badge, time ago`).

### Task 2: Rework `FeedPage` — hero strip + list spacing + skeletons

**Files:**
- Modify: `src/app/feed/page.tsx`

- [ ] **Step 1:** Read current `feed/page.tsx`.
- [ ] **Step 2:** Update the page:
  - Add an `AseanFlags` hero strip under the header on the feed page (flag chips with `data-flag-chip`).
  - Card list uses the new card styles + spacing; loading shows a small skeleton block; empty state keeps `m.feedEmpty`.
  - Keep the refetch on `[user, lang]` (verified behavior: all posts flip language on change).
- [ ] **Step 3:** Commit (`feat: feed page hero strip and spacing, skeletons while loading`).

### Task 3: Add feed styles to `globals.css`

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1:** Add `.feed-card`, `.feed-hero`, icon chip styles, hover lift, responsive tweaks.
- [ ] **Step 2:** Commit (`style: feed card styles for hero, spacing and hover`).

### Task 4: Build + browser re-test on dev

- [ ] `npm run build` → exit 0.
- [ ] Serve dev, sign in, land on `/feed`: verify cards render with icons, hero strip, spacing; check console for errors.
- [ ] Language switch (e.g. English → Vietnamese): verify page title, header, all cards' titles/summaries/original labels change together.
- [ ] Commit any fixes found.

---

**Execution:** I'm implementing natively in this session (the recommended approach for this size), since you approved the design. Say the word to run the plan differently.
