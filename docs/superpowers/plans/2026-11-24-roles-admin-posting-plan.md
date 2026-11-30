# SEAblings Only — Roles (admin/creator/user) + posting + polls — plan (2026-11-24)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Add roles (admin/creator/user). Anthony = admin. Admin+creator can post (text/video/poll). User = comment + poll vote.

**Architecture:** `profiles.role` column (default `user`); `src/lib/roles.ts` (Role type + ADMIN_EMAILS + `useRole()`); `PostComposer` in `/feed`; new API routes `POST /api/posts`, `POST /api/posts/:id/vote`, `POST /api/roles`, `DELETE /api/accounts/:id`, `DELETE /api/comments/:id`; polls stored as `posts.kind="poll"` + `poll_options`/`poll_votes` columns.

---

### Task 1: Roles infra (`roles.ts` + db + `useRole`)

**Files:**
- New: `src/lib/roles.ts`
- Modify: `src/lib/db.ts` (role column + migration), `src/lib/types.ts` (Profile + User role)

- [ ] Read `db.ts`, `types.ts`, `api/profile/route.ts`.
- [ ] Add `role` to `profiles` table (migration) + `Profile` interface.
- [ ] Create `src/lib/roles.ts`: `type Role`, `ADMIN_EMAILS = ["AntJack4600@gmail.com"]`, `isAdmin(profile, email)`, `isCreatorOrAdmin`.
- [ ] Extend `/api/profile` GET/POST to include `role`.
- [ ] Create `useRole()` hook (returns `{ role, isAdmin }` — profile role or 'user' default; admin if profile.role==='admin' or email in ADMIN_EMAILS).
- [ ] Commit (`feat: roles infra — profiles.role, roles.ts, useRole()`).

### Task 2: Composer + POST /api/posts

**Files:**
- New: `src/components/PostComposer.tsx`
- New: `src/app/api/posts/route.ts`

- [ ] `POST /api/posts`: auth required; role gate (admin|creator); fields: kind (text|video|poll), title, body, media_url, poll_options[]; insert; return post.
- [ ] `PostComposer`: form — kind select, title, textarea, media_url input, poll options (multi-line); submit via POST /api/posts; on success refetch `/api/feed`.
- [ ] Integrate into `/feed` (visible to admin/creator).
- [ ] Commit (`feat: post composer for admin/creator on /feed`).

### Task 3: Admin bar

**Files:**
- New: `src/components/AdminBar.tsx`
- Modify: `src/app/feed/page.tsx`

- [ ] AdminBar (admin only) on `/feed`:
  - "Grant creator" — uid input + button → POST /api/roles
  - "Delete account" — uid + confirm → DELETE /api/accounts/:id (Firebase deleteUser + profile/comments)
  - "Erase comment" — comment id → DELETE /api/comments/:id
- [ ] `/api/roles` (admin: set uid → 'creator'), `DELETE /api/accounts/:id`, `DELETE /api/comments/:id`.
- [ ] Commit (`feat: admin bar — grant creator, delete account, erase comment`).

### Task 4: Polls — vote API + card UI

**Files:**
- Modify: `src/app/api/posts/route.ts`, `src/lib/db.ts`, `src/components/PostCard.tsx`, `src/components/FeedCarousel.tsx`?

- [ ] Add `poll_options`, `poll_votes` columns to `posts` (migration).
- [ ] `POST /api/posts/:id/vote`: any role; only on polls.
- [ ] PostCard: for `kind==='poll'` render vote buttons (option label + count) — votes update via the vote API.
- [ ] Commit (`feat: poll votes + poll card UI`).

### Task 5: Build + browser verify

- [ ] `npm run build` exit 0.
- [ ] Browser (dev 3000): sign in as dummy (user) → no composer, vote button on poll, comment works. Sign in as admin (design doc) → composer visible, grant-creator panel visible.
- [ ] Commit fixes.

---

**Assignments+quizzes side question (for later):** Find-Skills found `jwynia/agent-skills@pdf-generator` (932 installs) and quiz skills `readwiseio/readwise-skills@quiz` (619) + `rampstackco/claude-skills@quiz-and-assessment-design` (368). The 10 seeded posts would each get ~10-20 min of assignment work with quizzes. I'll generate PDFs + quizzes myself unless you prefer a skill.

**Execution:** Native, this session.
