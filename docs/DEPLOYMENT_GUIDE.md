# Deployment guide

Target stack: **Vercel** (frontend) · **Render** (backend) · **Neon** (PostgreSQL).

Do not claim a live deployment until URLs are verified.

## 1. Neon database

1. Create a Neon project.
2. Copy **both** connection strings from Neon:
   - **Pooled** (hostname contains `-pooler`) → `DATABASE_URL`
   - **Direct** (hostname does **not** contain `-pooler`) → `DIRECT_URL`
3. Both should include `sslmode=require`.
4. Prisma uses `DIRECT_URL` for migrations (advisory locks fail through PgBouncer/pooler — Prisma `P1002`).
5. Migrations run during the Render **build**: `npx prisma migrate deploy`
6. Do **not** run migrate in the Start Command (causes lock timeouts on restarts).
7. Optionally seed once from a one-off shell: `npm run prisma:seed` (metadata only).

## 2. Render backend

### Critical settings

| Setting | Value |
| --- | --- |
| **Root Directory** | `backend` |
| **Runtime** | Node |
| **Node version** | `22` (`NODE_VERSION=22`) |
| **Build Command** | `npm ci && npx prisma generate && npx prisma migrate deploy` |
| **Start Command** | `npm start` (do **not** run migrate here) |
| **Health Check Path** | `/api/health` |

`npm ci` requires `backend/package-lock.json` to be committed. Do **not** set Root Directory to the repo root — the root `package.json` has no lockfile and will fail with `npm error EUSAGE`.

Blueprint files:

- Repo root: `render.yaml` (`rootDir: backend`)
- Also mirrored under `backend/render.yaml` for services created with Root Directory = `backend`

### Environment variables

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** connection string (`-pooler` host) |
| `DIRECT_URL` | Neon **direct** connection string (no `-pooler`) |
| `JWT_SECRET` | Long random secret |
| `CSRF_SECRET` | Long random secret |
| `FRONTEND_URL` | Exact Vercel origin, e.g. `https://stockpulse.vercel.app` |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `HOST` | `0.0.0.0` (optional; server defaults to this) |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAMESITE` | `none` if browser calls Render directly; `lax` if Vercel proxies `/api` |
| `CACHE_TTL_SECONDS` | `60` |
| `JWT_EXPIRES_IN` | `1d` |

### Auth across Vercel ↔ Render

Browsers often block third-party cookies when the SPA host differs from the API host. StockPulse therefore supports:

1. **HttpOnly cookie** (`token`) — preferred when same-site via Vercel `/api` rewrite
2. **Bearer `accessToken`** — returned on login/register and sent as `Authorization: Bearer …` when cookies are blocked

Recommended production setup:

1. Vercel env: `VITE_API_URL=/api`
2. `frontend/vercel.json` rewrite `/api/:path*` → `https://stockpulse-pl2d.onrender.com/api/:path*`
3. Render env: `FRONTEND_URL` = exact Vercel origin (no trailing slash)
4. `COOKIE_SAMESITE=lax` with the proxy (or `none` + `COOKIE_SECURE=true` for direct Render calls)

If the browser Network tab still shows calls to `https://…onrender.com` instead of your Vercel `/api/…`, the frontend was built with a full Render `VITE_API_URL` — rebuild with `/api`.

Do **not** set a fixed `PORT` in Render — Render injects `PORT` automatically. The Express app listens on `process.env.PORT` and binds `0.0.0.0`.

### Why Prisma is a production dependency

`prisma` (CLI) lives in `backend` **dependencies** (not only `devDependencies`) so `npx prisma generate` and `npx prisma migrate deploy` work when Render installs with `NODE_ENV=production`.

## 3. Vercel frontend

1. Set the Vercel project Root Directory to `frontend`.
2. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`
3. Backend `FRONTEND_URL` must match the Vercel origin exactly.
4. Cookies use `SameSite=None; Secure` in production for cross-origin auth.

## 4. Production authentication checklist

- [ ] HTTPS everywhere
- [ ] `COOKIE_SECURE=true`
- [ ] CORS origin equals frontend URL
- [ ] CSRF token fetched before login/register
- [ ] JWT / DB secrets not committed
- [ ] Health endpoint returns `healthy`
- [ ] Render Root Directory is `backend`
- [ ] `backend/package-lock.json` is in git

## 5. Local production-install smoke test

```bash
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
npm start
```

Then: `curl http://localhost:$PORT/api/health` (or port 5000 locally).

## 6. Verify deployed API

```bash
curl https://YOUR-API.onrender.com/api/health
```

Open the Vercel URL, register a user, confirm quotes load, add a watchlist item, and refresh to confirm persistence.
