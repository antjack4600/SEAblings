# TikTok-style feed — implementation plan (2026-11-24)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** `/feed` for signed-in users becomes a swipe-able story carousel — one story at a time, full-width and centered; ArrowLeft/ArrowRight + prev/next buttons advance; language switch flips the whole screen.

**Architecture:** `feed/page.tsx` keeps fetch/skeleton/empty state; when signed in renders `<FeedCarousel posts locale />`. New component `src/components/FeedCarousel.tsx`. CSS in `globals.css`.

---

### Task 1: `feed/page.tsx` — render carousel when signed in

**Files:** Modify `src/app/feed/page.tsx`.

- [ ] Read current file.
- [ ] Replace the `posts.map(<PostCard/>)` branch with `<FeedCarousel posts={posts} locale={locale} />`.
- [ ] Commit (`feat: feed carousel replaces the card list`).

### Task 2: New `FeedCarousel`

**Files:** New `src/components/FeedCarousel.tsx`.

- [ ] State: `const [index, setIndex] = useState(0)`; `useEffect` resets on `[posts]` (length change) and posts empty.
- [ ] Handlers: `next()`/`prev()` clamp 0..n-1; `onKeyDown` (ArrowLeft/ArrowRight).
- [ ] Render: `posts[index]` in `<article data-post-card className="feed-carousel-card">`; bottom bar with prev/next buttons (`type="button"`, aria-label using card title).
- [ ] Commit (`feat: feed carousel component with swipe + arrow navigation`).

### Task 3: CSS

**Files:** Modify `src/app/globals.css`.

- [ ] `.feed-carousel` (page, centered, min height), `.feed-carousel-card` (bigger gaps, title 1.4rem, summary text-lg), `.feed-carousel-bar` with buttons.
- [ ] Commit (`style: feed carousel full-width centered layout`).

### Task 4: Build + browser verify

- [ ] `npm run build` exit 0.
- [ ] Dev browser: sign in → `/feed`: one story card visible, title/summary/icons visible, prev/next works, arrows move, no console errors.
- [ ] Language switch en→vi: title/summary/original flip.
- [ ] Commit fixes if any.

**Execution:** Native, this session.
