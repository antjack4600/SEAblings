# Feed "Pop" — Visual upgrade: shader backdrop, floating logo, stories rail

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (this run).

**Goal:** Make `/feed` feel less "boring card list": a WebGL shader backdrop (like the landing page), a floating logo on the feed, a top "stories" row of flag chips (the side rails), media headers on cards, and more visual room. Follow-up later (separate plan): tiktok-style full-screen swipe feed if desired.

**Architecture:** Reuse the existing `ShaderBackground` component on the feed page; extend the hero/rail with the `AseanFlags` chips (already used on landing); extend `PostCard` with an optional `media_url` image header; add a `StoriesRow` component; keep all current behavior (language switching flips every card, verified).

**Tech Stack:** Next.js 16, React 19, Tailwind 4, app CSS vars (`--gold`, `--card`, `--accent`), existing `ShaderBackground`.

**Spec:** Approved in conversation — Pick C: card list + shader backdrop + floating logo + top stories row + card media headers.

## Global Constraints

- All work in `/home/anthony/Desktop/ASEAN News Feed App/app` on branch `main` (ahead of origin).
- Serve + browser re-test on `http://localhost:3000` after each step; commit each verified step.
- No new dependencies (Tailwind + existing CSS vars).

## Review Focus

- Language uniformity: switching languages still flips the entire screen (title, header, every card, stories) together.
- No behavior regressions: cards still render `title`, `summary`, `country_code`, `originalLanguage`, and `Comments`; feed fetch still refetches on `[user, lang]`.

---

### Task 1: Feed page — shader backdrop + floating logo + stories rail

**Files:**
- Modify: `src/app/feed/page.tsx`
- New: `src/components/FeedStories.tsx`

- [ ] **Step 1:** Read current `feed/page.tsx` + `PostCard.tsx`.
- [ ] **Step 2:** In `feed/page.tsx`:
  - Render `<ShaderBackground />` as the page backdrop.
  - Render `<FeedStories />` above the hero strip.
  - Pass the floating `.logo` element to `FeedStories`/`PostCard` area? Keep it simple: a small `FeedFloatingLogo` (reuse `.logo-float` styles: 60–84px, gentle bob) placed at the right edge of the header or top-left; aria-hidden, subtle.
- [ ] **Step 3:** Create `FeedStories` — a horizontally-scrollable row of `AseanFlags` chips (11 flags), like a "stories" rail.
- [ ] **Step 4:** Commit (`feat: feed shader backdrop, floating logo, stories rail`).

### Task 2: Cards with media headers

**Files:**
- Modify: `src/components/PostCard.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1:** Read current `PostCard.tsx`.
- [ ] **Step 2:** Add an optional `mediaUrl` prop to `PostCard`; when present, render a media block above the title (video if exists in data, else nothing).
- [ ] **Step 3:** Add CSS: `.feed-media`, card background slight gradient, glow on hover.
- [ ] **Step 4:** Commit (`style: feed card media headers and hover glow`).

### Task 3: Build + browser re-test

- [ ] `npm run build` → exit 0.
- [ ] Serve dev, sign in, land on `/feed`: check console for errors, verify feed renders, stories row present, floating logo visible, hover lift still works.
- [ ] Language switch en→vi: verify everything (title, stories, every card) flips together.
- [ ] Commit any fixes found.
- [ ] Save a screenshot of the feed to `session-artifacts/screenshots/qa_feed_pop_2026-11-24.png`.

---

**Execution:** I'm implementing natively in this session (recommended).
