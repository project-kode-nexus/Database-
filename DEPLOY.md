# Deploying Kode Nexus for free

Two independent pieces, both deployable on free tiers:

- **Frontend** — a static site (no build step) → **Vercel** (or Netlify / GitHub Pages / Cloudflare Pages — any of these work identically).
- **Backend** *(optional)* — a small Express + SQLite API → **Render** free web service.

You can deploy the frontend alone and stop there — it runs completely standalone on `localStorage`. Add the backend only if you want real cross-device accounts.

---

## Part 1 — Frontend on Vercel

1. Push this repository to GitHub (or GitLab/Bitbucket).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. Vercel will try to auto-detect a framework. Override it:
   - **Framework Preset:** `Other`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.` (the repo root — or `kode-nexus` if your repo has other folders alongside it)
   - **Install Command:** *(leave empty)*
4. Click **Deploy**. Since there's no build step, this finishes in seconds.
5. Your site is live at `https://<project-name>.vercel.app`.

That's it — no environment variables needed for offline-only mode. Every visitor gets their own `localStorage`-backed account system automatically.

### Alternative: Netlify
Same idea — **New site from Git**, leave the build command empty, set the publish directory to the repo root.

### Alternative: GitHub Pages
Repo **Settings → Pages → Deploy from a branch**, pick `main` and `/ (root)`. No workflow file needed since there's no build step.

---

## Part 2 — Backend on Render (optional)

Render's free web services work well for this because `sql.js` needs no native compilation — it's pure WebAssembly, so the standard Node buildpack just works.

> **Free-tier note:** Render's free web services spin down after ~15 minutes of no traffic and take 30–60s to wake back up on the next request. Kode Nexus's frontend already handles this: it health-checks the backend on load with a short timeout and **automatically falls back to offline/local mode** if the server is asleep or unreachable, so the site never breaks — it just runs locally until the backend wakes up.

### Steps

1. Push this repo to GitHub if you haven't already.
2. Go to [render.com](https://render.com) → **New** → **Web Service** → connect your repo.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Add environment variables (Render dashboard → **Environment**):
   | Key            | Value                                                              |
   |----------------|---------------------------------------------------------------------|
   | `JWT_SECRET`   | any long random string — generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `FRONTEND_URL` | your Vercel URL, e.g. `https://kode-nexus.vercel.app`               |
5. Click **Create Web Service**. First deploy takes a couple of minutes.
6. Once live, seed the database. Render's free tier doesn't offer a persistent shell by default, so the simplest path is to run the seed script as a **one-off job**:
   - Render dashboard → your service → **Shell** tab (available on free tier for one-off commands) → run:
     ```bash
     npm run seed
     ```
   - This populates the SQLite file from `js/content-data.js` and creates the two demo accounts.

   > SQLite lives on Render's local disk. Free-tier services have **ephemeral storage** — the database resets on every redeploy. For a club project this is usually fine (re-run `npm run seed` after deploys); if you need durable storage, upgrade to a Render persistent disk, or swap in a hosted Postgres later.
7. Confirm it's alive: visit `https://your-service.onrender.com/api/health` — you should see `{"status":"ok", ...}`.

### Connect the frontend to it

Open `index.html`, find:
```js
window.KN_CONFIG = {
  API_BASE: ''
};
```
Set it to your Render URL:
```js
window.KN_CONFIG = {
  API_BASE: 'https://your-service.onrender.com'
};
```
Commit and push — Vercel redeploys automatically. Reload the site; the sidebar's connection pill should switch from **Local** to **Live** once the backend responds (allow a few seconds if it was asleep).

---

## Alternative free backend hosts

Render isn't the only option — the backend is a standard Express app with no native dependencies, so it also runs unmodified on:
- **Railway** (free trial credits)
- **Fly.io** (free allowance, needs a `Dockerfile` or `fly launch` autodetection)
- **Cyclic** / **Glitch** for lighter-weight hosting

Whichever you pick, the only two things that matter are: run `npm install && npm start` in `/backend`, and set `JWT_SECRET` + `FRONTEND_URL`.

---

## Verifying the full stack

1. Visit your frontend URL.
2. Sign up for a new account.
3. Check the sidebar — it should say **Live** if the backend is connected, **Local** otherwise (both work correctly).
4. Run a practice session, check that **Dashboard → Recent activity** updates.
5. Open the same account on a different device/browser — if backend-connected, your progress follows you; if local-only, each browser has its own independent progress (by design).
