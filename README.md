<img src="assets/georgie.gif" alt="georgie animated avatar" width=15%>

🇬🇧 English · 🇮🇹 [Italiano](README.it.md) · 🇪🇸 [Español](README.es.md)

# georgie

a web app for managing our physical home library — browsing, cataloguing, lending, and exchanging the books on our shelves.

**georgie** was the family nickname of jorge luis borges, inherited from the english side of his family. before he was the writer who imagined paradise as a kind of library, he was a boy called georgie who grew up roaming his father's library in buenos aires — the place he would mythologize for the rest of his life, and to which he eventually returned as director of argentina's national library. this project borrows his nickname for a much smaller library: the one at home.

> live at [georgie.leandroestrella.com](https://georgie.leandroestrella.com/)

## how it works?

the catalog lives in a small database behind a backend that answers in a fraction of a second. a google sheet stays a complete, editable copy of it, kept in sync both ways: a change made in the app reaches the sheet a few seconds later, and an edit made in the sheet reaches the app the next time someone opens it (or right away, from the sheet's own "sync" menu). a static web app shows the catalog to people who sign in with google and are on the library's list, and lets them change it. everyone else gets the same app on a demo library, or the real one, read-only, through a share link.

```mermaid
%%{init: {'theme': 'dark'}}%%
flowchart LR
    V[visitor] -->|tries the demo, or opens a share link| SPA[georgie web app]
    A[admin] -->|google sign-in| SPA
    A -.->|scan barcode / lookup isbn| SPA
    SPA -->|reads, and writes with a session| API[backend: cloudflare worker]
    API --> DB[(database)]
    API <-->|sync, both ways| SHEET[(private google sheet)]
    A -.->|bulk edits| SHEET
    SPA -->|metadata| EXT[google books / open library]
    SPA -->|covers| COV[your host / open library / amazon]
```

## features

- 📚 a catalog to browse — instant search; filter by zone, theme, author, owner, language, read-by and status; sort by title, author or year; card and table views, both responsive down to a phone
- 👋 a demo library for visitors — thirty books in english, italian and spanish, from shakespeare, dante and cervantes to mónica ojeda, with at least one for every theme; everything can be tried and nothing is saved
- 🔗 a **copy share link** button — sends someone the real library, or a single book, read-only and with no login; who has borrowed a book is left out
- 🔎 book details fetched from the web by isbn (google books → open library), only filling empty fields; title/author search with a candidate picker for books with no isbn
- 📷 **barcode scanning** — point a phone camera at the back-cover barcode (the ean-13 *is* the isbn) to look a book up; native on android, a lazy-loaded decoder on ios
- 🖼 covers with a fallback chain: stored url → open library → amazon by isbn-10 → a zone-tinted placeholder; admins can pin the shown cover — or snap a photo of the book — to your own host so it never rots
- ✏️ admin sign-in to add, edit, archive (soft-delete, with an archived view + restore) and lend books
- 🧹 a "needs attention" filter (missing year, `circa`, no cover, no original language) — the tool for finishing the catalog from the shelf
- 🤝 loan tracking — lend a book (borrower + date), return it; a staged exchange flow (offered → confirmed → in transit → received) for books traded on book-exchange platforms — linking the outgoing book to its incoming replacement
- 🗂 categories driven by the sheet itself: zones (with their own colors, and emoji or image markers) grouping themes, mirroring the physical shelves; owner and reader badges come from the sheet too
- 🌍 interface in english, italiano and español (zone/theme/language names and zone/theme descriptions translate too)
- 🪪 human-readable call-number ids (`ORW-198-1950`), generated once and immutable
- 📊 an admin-only **overview** page — books by zone (drilling down into each zone's themes), by language, original vs. translated, and per-user reading stats; every figure links through to the matching filtered catalog view
- 🕘 an admin-only **activity log** — every add, edit, archive, restore, loan and return, newest first, with who did it, what changed, and a link back to the book
- 📖 an in-app **about** page — the project readme, rendered from the georgie avatar — with a footer linking to the source and the author
- 🗄️ daily backups of the whole spreadsheet, pulled by a cPanel cron job via a Google service account and exported to XLSX, stored behind a deny-all `.htaccess` — rotation keeps the last 14 daily plus 6 monthly snapshots (optional, self-hosted setup)

## tech stack

- [vite](https://vitejs.dev/) + [react](https://react.dev/) + [typescript](https://www.typescriptlang.org/) — static frontend
- [tailwind css](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) — styling and components
- [react-router](https://reactrouter.com/) — client-side routing
- [react-i18next](https://react.i18next.com/) — internationalization (english / italiano / español)
- [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) — barcode scanning, with the browser's native `BarcodeDetector` when available
- [pomuku](https://github.com/leandroestrella/pomuku) — the shared packages georgie is built on: components and theme, sign-in, the data client, translations, and the backend core
- [hono](https://hono.dev) on [cloudflare workers](https://workers.cloudflare.com/) + [d1](https://developers.cloudflare.com/d1/) — the backend api and its database (the free plan is enough)
- [google identity services](https://developers.google.com/identity) — admin sign-in
- [google sheets](https://www.google.com/sheets/about/) — the editable copy of the database, kept in sync both ways; a small [apps script](https://developers.google.com/apps-script) adds the sheet's "sync" menu
- [ftp-deploy-action](https://github.com/SamKirkland/FTP-Deploy-Action) — deploys to cpanel on push to `master`
- php — two small cpanel scripts: cover uploads and the daily spreadsheet backup (see [cpanel/README.md](cpanel/README.md), [docs/backups.md](docs/backups.md)); nothing else in the stack touches php

## repository layout

```
web/          the spa (vite + react)
server/       the backend: a cloudflare worker with its database, kept in sync with the sheet
apps-script/  the sheet's own script: its "sync" menu
cpanel/       optional php: cover hosting, and the daily spreadsheet-backup cron script
docs/         maintainer guides (book ids, sheet markers, translations, backups)
assets/       brand art
```

## run your own instance

georgie is a template for anyone who wants to catalog their own shelves:

1. copy the google sheet template — a `Catalog` tab with the book columns, a `Zones` tab defining your categories, a `Lists` tab for owners/languages, and a `Users` tab listing who may make changes (the exact column headers are in [docs/sheet-setup.md](docs/sheet-setup.md)). keep it **private** (the app reads it through the backend, so it never needs to be link-shared)
2. create a google oauth client id (web application) for the sign-in button; add your site's origin to its authorized javascript origins
3. deploy the backend — a cloudflare worker with a d1 database, connected to your sheet through a google service account — following [server/README.md](server/README.md). its first "sync now" imports your sheet
4. copy `web/.env.example` to `web/.env.local` and fill in `VITE_API_URL` (your worker's address) and `VITE_GOOGLE_CLIENT_ID` — both are public, so they can also live in github repo secrets for the deploy action
5. `npm install` in `server/` and in `web/` (the web app imports the backend's schema), then `npm run build` in `web/`, and host the `dist/` folder anywhere static files live (an `.htaccess` for spa routing + basic headers is included for apache/cpanel; it also asks search engines to list only the front page — remove its `X-Robots-Tag` line if you want the rest found too)
6. *(optional)* to let admins save covers to your own host, drop [`cpanel/upload-cover.php`](cpanel/upload-cover.php) on the server and give the worker its address and secret — see [cpanel/README.md](cpanel/README.md)
7. *(optional)* for daily spreadsheet backups, drop [`cpanel/backup/run-backup.php`](cpanel/backup/run-backup.php) on the server and add a cPanel Cron Job — see [docs/backups.md](docs/backups.md)

both config values are safe to publish (the oauth client id is public by design, and every write is gated server-side: it needs the session of someone on the `Users` tab) — nothing secret ever lands in the repo.

a share link (`?library=real` on the site's address) is a convenience, not a lock: the backend's catalog address is public, so anyone who has it can read the books on your shelves. archived books, borrowers' names and exchange notes are only sent to people who are signed in.

## maintainer guides

day-to-day how-tos for running your catalog live in [`docs/`](docs/):

- [sheet setup](docs/sheet-setup.md) — the exact `Catalog` / `Zones` / `Lists` column schema
- [book ids](docs/book-ids.md) — how call-number ids are generated, adding books straight in the sheet, and the rare manual re-mint
- [markers](docs/markers.md) — owner/reader/zone badges driven by sheet columns
- [translations](docs/translations.md) — translating zone/theme names and descriptions, and language names
- [cover hosting](cpanel/README.md) — the optional self-hosted cover endpoint
- [spreadsheet backups](docs/backups.md) — the optional daily backup cron job

## development

work happens on the `develop` branch; merging to `master` triggers the build and ftp deploy to cpanel via github actions.

```bash
cd server
npm install
npm test        # the whole backend on a local database, against a spreadsheet kept in memory

cd ../web
npm install
npm run dev     # runs on the demo library until VITE_API_URL is set — no backend needed
npm test        # vitest (the api client, filters, validation, metadata)
npm run build   # typecheck + production build
```

the data model and its rules (columns, validation, the call-number id) are written once, in `server/src/schema.ts`, and imported by the web app — so `server/` has to be installed for `web/` to build. pure logic is kept framework-free, so it's unit-tested without a live sheet.

## license

[apache 2.0](LICENSE)
