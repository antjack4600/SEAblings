# SEAblings Only — Roles (admin/creator/user) + posting + polls — design (2026-11-24)

**What:** Three account roles (admin, creator, user). Admin = Anthony (owner). Admin + creator can post (text, video, poll). User = comment + poll vote only.

**Why:** Anthony is the owner/admin; other users should be able to join as "creator" (post) or "user" (comment/vote).

**Goals**
- Role stored per account, default `user` for new sign-ups.
- Sign-in as Anthony → `admin`. Admin powers: change any user's info, delete accounts, grant creator, erase anyone's comments.
- `creator` role: post text/video/poll + comment.
- `user` role: comment + poll voting only.

**Anti-goals**
- No auth changes (Firebase Auth sign-in stays; roles are app-level).
- No email verification changes.
- No new data stores beyond `profiles.role`, `posts.kind=poll` (+poll options/votes), new API routes.

**Constraints**
- Existing tables: `users(uid, email, display_name)`, `profiles(uid, username, name, country, ...)`, `posts(id, language_code, country_code, kind, title, body, media_url, summary, created_at, translations)`, `comments(id, post_id, user_id, body, created_at)`.
- Build + browser tests after each step; verify with dev server on :3000.

**Design decisions (my picks)**
1. **Where roles live:** `profiles.role` (uid-keyed, default `user`), plus `users` table untouched. Admin seed by email (admin's email is in `ADMIN_EMAILS` list). Grantable via `/api/roles` (admin → set role of another uid).
2. **Admin identification:** `useRole()` returns `role` from the profile and `isAdmin` = profile.role==='admin' || email ∈ ADMIN_EMAILS. (Documented; can migrate to DB-only later.)
3. **Polls:** extend `posts.kind` to include `poll`; add `posts.poll_options` (JSON array) + `posts.poll_votes` (JSON map uid→bool). `POST /api/posts` for creation; `POST /api/posts/:id/vote` for votes.
4. **Composer:** `PostComposer` on `/feed` — visible to admin/creator. Fields: kind (text|video|poll), title (optional), body/summary (for text/video), media_url for video, poll options (1+ lines, comma or line separated) for polls. POST → success refetches `/api/feed`.
5. **Admin bar:** `AdminBar` on `/feed` (admin only):
   - "Grant creator" — input uid (or username?), button → POST /api/roles {uid, role:"creator"}
   - "Delete account" — input uid, confirm, → DELETE /api/accounts/:uid (Firebase deleteUser + profiles + comments)
   - "Erase comment" — input comment id → DELETE /api/comments/:id
6. **Comments:** `user` role: Comments component unchanged (comment + vote). Admin can erase.

**API routes (new):**
- `POST /api/posts` — auth required; role check (admin|creator). Creates post with translations? (title only, no translations for new posts).
- `POST /api/posts/:id/vote` — any role; on poll posts.
- `POST /api/roles` — admin only: set uid's role to 'creator'.
- `DELETE /api/accounts/:id` — admin: Firebase deleteUser + delete profiles/comments.
- `DELETE /api/comments/:id` — admin.

**Execution:** Native, this session.
