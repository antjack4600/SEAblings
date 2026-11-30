# SEAblings Only — TikTok-style feed design (2026-11-24)

**What:** The signed-in `/feed` becomes a swipe-able, full-screen-ish story view: one story (post card) at a time, taking most of the viewport; the user swipes/gestures to the next story. Keeps language uniformity, i18n strings, sign-out, comments, and the stories rail.

**Goals**
- "Feed feels like TikTok, not X": a single card is the focus, big typography, plenty of room.
- Swipe to see next story: mobile swipe + desktop arrow keys/buttons (no mouse-drag guessing; touch swipe is the primary).
- No regressions: posts still show title, summary, media, icons, comments; switching language still flips the screen; build + browser tests pass.

**Anti-goals**
- No infinite auto-play (user keeps control).
- No redesign of landing or other pages.
- No new data (stories stay the existing seeded posts; no new fetch endpoints).

**Constraints**
- Next.js 16.4, React 19, Tailwind 4. Build exit 0, ESLint unchanged issues.
- Story data = the existing `/api/feed?lang=X` posts (10 today).
- Swift: keep `data-post-card`/`data-post-title` attributes for tests.

**Approach**
1. `feed/page.tsx` — when signed in, render `<FeedCarousel posts={posts} lang={lang} />` instead of the card list. Keep loading skeleton + empty state.
2. New `FeedCarousel` component:
   - State: `index`.
   - Effects: reset index on `lang`/`user` change.
   - Renders the current `PostCard` in a `.feed-carousel-card` (larger, centered, bigger gap).
   - Prev/Next controls: small text buttons ("← Stories", "Stories →") at bottom; also sets `aria-label`.
   - Keyboard: ArrowLeft/ArrowRight on window (bound only while mounted; also reset on language change).
3. CSS: `.feed-carousel`, `.feed-carousel-card` (bigger title/summary/icons), dots? Keep it simple: prev/next buttons + title at bottom center.
4. Verification: build exit 0; browser (dev 3000): sign in → /feed shows ONE story card; use keyboard arrows → title/summary change; click buttons → moves. Language switch en→vi flips the screen (page title, header, card, original badge).

**Execution:** Implement natively by default; builder/subagent available on request.
