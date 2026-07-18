# Kode Nexus

A structured practice platform for **Web Development, Data Structures & Algorithms, and Python** — built for a tech club. Instant-feedback practice, timed mock tests, bookmarks, and analytics that actually tell you what to revise next.

Live 3D hero built with Three.js, a graphite / amber-gold / violet cybersecurity-SaaS aesthetic, and a fully responsive, accessible interface.

## How it's built

This is intentionally a **zero-build, dependency-free static site**. No React, no bundler, no `npm install` required to run the frontend — just HTML, vanilla JavaScript (ES modules), and hand-written CSS. Three.js loads from a CDN via an import map. This means:

- It deploys to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages) with **zero build step**.
- There's nothing to break on deploy — no dependency resolution, no bundler config, no version drift.
- It works fully offline-capable out of the box, persisting everything to `localStorage`.

A real **Express + SQLite backend** (`/backend`) is included for anyone who wants actual cross-device accounts. It's fully optional — see [Two ways to run this](#two-ways-to-run-this) below.

## Project structure

```
kode-nexus/
├── index.html              # single entry point
├── css/                    # tokens, base, components, landing, app
├── js/
│   ├── main.js              # router wiring + bootstrap
│   ├── router.js            # tiny hash router
│   ├── store.js              # reactive state + localStorage helpers
│   ├── api.js                # unified data layer (local + remote adapters)
│   ├── content-data.js       # the question bank (subjects → chapters → topics → questions)
│   ├── ui.js                  # icons, toasts, modals, formatters
│   ├── charts.js              # dependency-free SVG chart renderers
│   ├── three/
│   │   ├── geode.js            # the 3D hero scene (Three.js)
│   │   └── particles-bg.js     # lightweight Canvas2D ambient background
│   └── views/                # one file per screen (landing, auth, dashboard, quiz, …)
└── backend/                 # optional real Express + SQLite API
    ├── index.js
    ├── db/database.js         # sql.js (SQLite compiled to WASM) — no native build step
    ├── routes/                # auth, exams, questions, attempts
    └── seed/seed.js            # seeds the DB from the same content-data.js the frontend uses
```

## Two ways to run this

### 1. Fully offline (default, zero setup)

Just open `index.html` through any static server — no backend, no build, no `npm install`. All accounts, attempts, bookmarks and progress live in the browser's `localStorage`. Two demo accounts are seeded automatically on first load:

| Role    | Email                  | Password   |
|---------|-------------------------|------------|
| Student | demo@kodenexus.dev      | demo1234   |
| Admin   | admin@kodenexus.dev     | admin1234  |

To preview locally:
```bash
cd kode-nexus
python3 -m http.server 8080
# → http://localhost:8080
```
Any static server works — `npx serve`, VS Code's Live Server, etc.

### 2. With the real backend (cross-device accounts)

1. Deploy `/backend` somewhere that runs Node (see [DEPLOY.md](./DEPLOY.md) for a free Render setup).
2. Open `index.html`, find the `window.KN_CONFIG` block near the top, and set:
   ```js
   window.KN_CONFIG = { API_BASE: 'https://your-backend.onrender.com' };
   ```
3. Redeploy the frontend. It will auto-detect the backend on load (with an automatic offline fallback if the server is unreachable or asleep) and show a **Live / Local** indicator in the sidebar and profile page.

The frontend and backend speak the exact same data shape, so switching between them is transparent to every view.

## Backend setup (local dev)

```bash
cd backend
npm install
cp .env.example .env      # fill in JWT_SECRET at minimum
npm run seed               # populates SQLite from js/content-data.js + creates demo accounts
npm run dev                 # → http://localhost:3000
```

The backend uses [`sql.js`](https://github.com/sql-js/sql.js) (SQLite compiled to WebAssembly), so there's no native compilation step — it installs and runs identically on every platform and free host.

## Deploying for free

See **[DEPLOY.md](./DEPLOY.md)** for full step-by-step instructions — frontend on Vercel, backend on Render, both on free tiers.

## Design system

Colors, type scale, spacing and motion tokens live in `css/tokens.css`. The palette is graphite surfaces with amber-gold and violet as the two accent colors, `Space Grotesk` for display type and `Inter` for body text, `JetBrains Mono` for numerics/code. The 3D hero is a procedurally generated "cracked geode" — faceted crystal shards with glowing edges, built directly in Three.js (no external 3D models).

## License

MIT — see [LICENSE](./LICENSE).
