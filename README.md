# SEAblings Only

**SEAblings Only** is a free, multilingual community news feed for the ASEAN region.
Members read stories from their own country and the wider region, in 17 languages,
and can post text, video links and polls. The same code powers:

- the **website** (Next.js, served locally at `http://localhost:3101` in dev), and
- the **desktop app** (Electron, installable on Linux, Windows and macOS, with offline reading/posting/voting).

- **Project folder:** `~/Documents/ASEAN News Feed App/` — all project files stay here.
- **Git repo:** this `app/` directory; remote `https://github.com/antjack4600/SEAblings.git`, branch `main`.
- **Design/security reviews:** done; see `session-artifacts/` at the project root for reports.

---

## 1. Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack, React 19.3) | `output: "standalone"` so Electron can bundle a self-contained server |
| Styles | Tailwind v4 + hand-written tokens in `src/app/globals.css` | Forced dark mode with a light toggle; reduced-motion + focus-visible rules |
| Auth | Firebase web SDK — email/password, click-to-verify | Client-side only; existing sessions persist locally |
| Database | better-sqlite3 (`data/sea_blings.db` gitignored) | Single lazy connection; idempotent migrations in `src/lib/db.ts` |
| i18n | Custom store + 17-language catalog | `src/i18n/config.ts`, `translations.ts`, `store.ts`, `t.ts` |
| Desktop | Electron 45 + electron-builder 26 | `electron/main.cjs`, `electron/preload.cjs`, icons in `electron/icons/` |
| QA | Python Playwright | Browser and Electron CDP scripts in `session-artifacts/` |

---

## 2. Run locally (website)

```bash
cd "/home/anthony/Documents/ASEAN News Feed App/app"
npm install
npm run dev -- -p 3101      # the "--" is required for Next's port flag
# open http://localhost:3101
```

Other commands:

```bash
npm run build               # production build (also creates .next/standalone)
npm start                   # serve the production build
npm run lint                # ESLint
```

`SITE_URL` defaults to `http://localhost:3101` (`src/lib/siteUrl.ts`) and is used for
canonical/OG/sitemap/robots links.

### Pages

| Route | What it does |
|---|---|
| `/` | Landing — sign-in form for guests, “Open Feed” shortcut for members |
| `/sign-in` | Legacy redirect stub to `/` (the landing page hosts `AuthForm`) |
| `/sign-up` | Creates a Firebase account, sends verification email, writes a profile |
| `/verified` | Post-verification landing screen |
| `/feed` | **Focus page** — sign-in gate, composer, story rail, one-post-at-a-time carousel, country filter, comments, votes; `AdminBar` for admins |
| `/profile`, `/settings` | Profile fields, language, light/dark mode, password/sign-out/delete account |
| `/suggestions` | Public suggestion form (drafts, honeypot spam guard) |
| `/about`, `/contact`, `/privacy-policy`, `/terms` | Public legal/info pages, localized |

### Posting rules (current product decision)

**Any signed-in user can create posts** (text, video URL, poll) from the composer in
`/feed`. The API checks that a `uid` is present; the UI does not gate the composer by
role. Admin-only actions (role changes, account deletion, moderation) remain role-gated
via `src/lib/roles.ts` (admin email allowlist) and are enforced server-side.

---

## 3. Data model and API

`src/lib/db.ts` owns the SQLite connection, `CREATE TABLE IF NOT EXISTS` statements,
`PRAGMA`-guarded `ALTER TABLE` migrations, and the seed data. `db.ts` reads the DB from
`SEABLINGS_DATA_DIR` when set (Electron), otherwise `process.cwd()/data`.

Main tables: `posts`, `users`, `profiles`, `comments`, `suggestions`, `language_coverage`,
`friends`. Posts carry `kind` (`text` | `video` | `poll`), optional `media_url`, and
poll columns:

- `poll_options`: JSON array of option labels.
- `poll_votes`: JSON object `{ "0": [uid, ...], "1": [...] }` — vote counts per option index;
  each user can hold only one vote, and voting the same option again removes it.

| Route | Method | Behavior |
|---|---|---|
| `/api/feed?lang=` | GET | Localized posts via `roundRobinFeed(30)` — equal coverage across 11 ASEAN countries; non-ASEAN posts are prepended so no user post is lost |
| `/api/posts` | POST | Creates text/video/poll post; validates country against the ASEAN list; requires `uid` |
| `/api/posts/[id]/vote` | POST | Toggle a poll vote for `{uid, optionIndex}`; single-choice per user |
| `/api/comments` | GET/POST | Comments for `?postId=`, or insert a comment |
| `/api/comments/[id]` | DELETE | Admin comment moderation |
| `/api/profile`, `/api/profile/exists` | GET/POST | Profile upsert / case-insensitive username check |
| `/api/roles` | GET/POST | Admin-only role assignment (`admin` itself is not assignable) |
| `/api/accounts/[id]` | DELETE | Admin-only account deletion with cascades |
| `/api/friends` | GET/POST | Mutual-friend ("like") relations |
| `/api/suggestions` | GET/POST | Public read + moderated intake |

**Important caveat:** Firebase web SDK cannot verify the caller's uid on the server
(`verifyIdToken` is firebase-admin only), so uid/email are **client-asserted**. All
fields are validated/whitelisted server-side and all SQL is parameterized; do not treat
the uid as cryptographically verified.

Video posts support YouTube and Vimeo links (converted to iframes in `PostCard.tsx`)
and direct video URLs (`<video>`). CSP `frame-src`/`media-src` in `next.config.ts`
allows the embed origins.

---

## 4. Desktop app (Electron)

### Build / run

```bash
# Development (builds Next, then opens Electron):
npm run electron:dev

# Installers (written to app/dist-electron/, gitignored):
npm run electron:build:linux     # AppImage + .deb  (works on Linux)
npm run electron:build:win       # NSIS .exe        (needs wine on Linux; prefer CI)
npm run electron:build:mac       # .dmg + .zip      (requires a macOS host; prefer CI)
```

Installers produced locally and in CI:

| OS | File | How produced |
|---|---|---|
| Linux | `dist-electron/SEAblings Only-0.1.0.AppImage`, `seablings-word_0.1.0_amd64.deb` | Local `npm run electron:build:linux` |
| Linux (Desktop entry) | `~/Desktop/SEAblings Only.desktop` → `app/dist-electron/SEAblings Only-0.1.0.AppImage` | The single Desktop icon; ship-only logo; no duplicate AppImage on the Desktop |
| Windows | `dist-electron/ci/seablings-windows/SEAblings Only Setup 0.1.0.exe` | GitHub Actions (Windows runner) |
| macOS | `dist-electron/ci/seablings-macos/*.dmg`, `*.zip` (x64) | GitHub Actions (macOS runner) |

To rebuild Windows/macOS artifacts:

```bash
gh workflow run "Build desktop installers" --repo antjack4600/SEAblings --ref main
gh run download <run-id> --repo antjack4600/SEAblings --dir dist-electron/ci
```

Workflow: `.github/workflows/build-desktop.yml`. macOS targets **x64** because the
bundled `better-sqlite3` prebuild is `darwin-x64`; Apple Silicon runs it via Rosetta.

### How it works

1. `next build` emits `.next/standalone` (server, routes, node_modules) plus `.next/static`.
2. Electron starts `server.js` as a child process on a free loopback port using
   `ELECTRON_RUN_AS_NODE=1` (Electron's own Node ABI), with `SEABLINGS_DATA_DIR` pointing
   at `app.getPath('userData')/data`.
3. On first launch the app copies `seed/sea_blings.db` there; the installation folder is
   never written to. The BrowserWindow loads `http://127.0.0.1:<port>/feed`.
4. `electron/preload.cjs` exposes a minimal `seablingsDesktop` bridge (desktop flag +
   guarded external-link opener). No Node access in the renderer.

### Offline behavior (by design)

| Feature | Offline? | Why |
|---|---|---|
| Read old posts, comments, polls | Yes | Local server + local SQLite |
| Post text/video links, vote, comment | Yes | Writes go to the local API/DB |
| Existing Firebase sign-in | Yes | Firebase session persists locally |
| First-time sign-in | No (needs internet) | Firebase must verify credentials; no passwords are cached locally |
| YouTube/Vimeo playback | No (needs internet) | Remote embeds; post text/embed element remain visible |

An `OfflineNotice` in the root layout tells the user what still works.

### Icon

The app/window/dock/taskbar icon comes from `ASEANAppLogoimage.png` at the project root,
converted to `electron/icons/icon.png` (512²), `icon.ico` (multi-size) and `icon.icns`.
`BrowserWindow` uses the PNG; electron-builder uses the platform-specific files.

### Desktop troubleshooting

- On this Ubuntu machine Electron exits under Wayland (color-manager errors); launch with
  `--ozone-platform=x11`. Normal desktops usually need no flag.
- If `next dev` says “Another next dev server is already running” after a crash, kill the
  stale pid holding port 3101 and delete `app/.next/dev/lock`.
- Standalone builds need `.next/static` and `public/` copied into the standalone folder;
  `prepareStatic()` in `electron/main.cjs` and `extraResources` handle this.
- `npmRebuild: false` is intentional: better-sqlite3 ships prebuilds for linux-x64,
  win32-x64 and darwin-x64 that load under Electron's ABI (verified).

---

## 5. Documentation standard (keep this up)

Every source file must carry:

1. a **file header comment** — purpose, responsibilities, exports/props/contracts, key invariants;
2. **inline comments** at non-obvious logic (auth gates, migrations, JSON parsing, vote toggles, CSP, a11y, responsive behavior);
3. comments that explain **why**, not restate the code; never remove existing comments.

This pass covered all 72 files under `src/` and `electron/` (commit `6cd80e0`).
Keep the same standard for every new file. Workflow YAML has explanatory comments too.

Additional knowledge base (read when relevant):

- `~/.config/opencode/BOOK_NOTES_CODING_BOOKS.md` — notes from every PDF in
  `~/Desktop/Coding and Math Books/` (all processed; do not re-read them).
- Extracted book text: `~/Documents/Anthony/book_texts/`.
- Book lessons applied here: least privilege + server-side validation, small idempotent
  migrations + parameterized SQL, familiar mobile nav/short forms, spaced cumulative review,
  Tufte's data-ink ratio, and “just enough” risk-driven architecture.

---

## 6. QA and evidence

Reports and scripts live in `~/Documents/ASEAN News Feed App/session-artifacts/`:

- `qa-reports/QA_Report_2026-11-30_video_polls.md` — 12/12 browser checks for posting, polls and video embeds.
- `qa-reports/QA_Report_2026-12-04_Electron_Desktop.md` — 8/8 desktop checks (including posting/voting with external domains blocked via CDP).
- `electron-qa/electron_qa.py` — CDP-driven desktop QA script (reads dummy credentials from
  `.secrets/` at runtime; never printed). Screenshots in `electron-qa/`.
- `session-notes/SESSION_PROGRESS_2026-12-04_electron.md` — desktop build handoff notes.
- One-off QA scripts live in `scripts/`; screenshots and evidence in `screenshots/`, `web-qa/` and `electron-qa/`.

Always re-run `npm run build` and the relevant browser/CDP QA after code changes.

---

## 7. Security notes

- No secrets in git. `.env.local` (Firebase public web config) and `data/` are gitignored;
  credentials in `session-artifacts/.secrets/` are mode 600 and never printed.
- All SQL is parameterized; profile fields are whitelisted; no `dangerouslySetInnerHTML`.
- CSP in `next.config.ts`: `default-src 'self'`, with `frame-src` for YouTube/Vimeo and
  `media-src` for direct videos; `connect-src` allows only Firebase auth origins.
- npm audit previously flagged high-severity advisories in unused Firebase packages
  (Firestore/gRPC); the app imports only `firebase/app` and `firebase/auth`. Do not run
  `npm audit fix --force` without review.
- Client-asserted uid/email is the main trust boundary — see section 3.

---

## 8. Next steps / roadmap

1. Deploy the website to a free host (Vercel recommended) — there is no public URL yet.
2. Decide the two pending product questions: cross-platform approach (recommend PWA +
   Capacitor + Tauri alongside Electron) and first monetisation model (recommend school licence).
3. Tablet version: Capacitor (Android/iPadOS) or installable PWA; not an Electron installer.
4. Optional: native Apple-Silicon macOS build once a darwin-arm64 SQLite prebuild is added.

For cross-session continuity, see `~/Documents/Anthony/HANDOFF_TO_CODEX_2026-12-02.md`.
