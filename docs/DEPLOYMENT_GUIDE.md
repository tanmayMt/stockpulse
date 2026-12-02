# Deployment guide

Target stack: **Vercel** (frontend) · **Render** (backend) · **Neon** (PostgreSQL).

Do not claim a live deployment until URLs are verified.

## 1. Neon database

1. Create a Neon project and copy the connection string.
2. Set it as `DATABASE_URL` for the backend.
3. Run migrations from CI/start command: `npx prisma migrate deploy`
4. Optionally run `npm run prisma:seed` once.

## 2. Render backend

1. Create a Web Service from the `backend` directory (see `backend/render.yaml`).
2. Environment variables:

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `JWT_SECRET` | Long random secret |
| `CSRF_SECRET` | Long random secret |
| `FRONTEND_URL` | Exact Vercel origin, e.g. `https://stockpulse.vercel.app` |
| `NODE_ENV` | `production` |
| `COOKIE_SECURE` | `true` |
| `CACHE_TTL_SECONDS` | `60` |
| `JWT_EXPIRES_IN` | `1d` |

3. Build: `npm install && npx prisma generate && npx prisma migrate deploy`
4. Start: `npm start`
5. Health check: `GET /api/health`

## 3. Vercel frontend

1. Import the `frontend` directory.
2. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`
3. Prefer documenting cross-origin cookie needs:
   - Backend `FRONTEND_URL` must match the Vercel origin
   - Cookies use `SameSite=None; Secure` in production
4. Optional: update `frontend/vercel.json` rewrite destination if you proxy `/api` same-origin (helps cookies). Same-site routing is preferred when possible.

## 4. Production authentication checklist

- [ ] HTTPS everywhere
- [ ] `COOKIE_SECURE=true`
- [ ] CORS origin equals frontend URL
- [ ] CSRF token fetched before login/register
- [ ] JWT secret not committed
- [ ] Health endpoint returns `healthy`

## 5. Verify

```bash
curl https://YOUR-API/api/health
```

Open the Vercel URL, register a user, confirm quotes load, add a watchlist item, and refresh to confirm persistence.
