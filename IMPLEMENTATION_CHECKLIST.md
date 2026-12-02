# Implementation checklist

- [x] Project structure (frontend / backend / docs)
- [x] Prisma schema + migration + seed (metadata only)
- [x] Env examples
- [x] Yahoo Finance service (quotes, search, history, indices, caching, stale fallback)
- [x] Auth (register/login/logout/me, bcrypt, JWT cookies, CSRF, rate limit)
- [x] Market / stocks / watchlist / health APIs
- [x] Dashboard UI (indices, charts, gainers/losers, watchlist preview)
- [x] Explore + stock details + watchlist pages
- [x] Light/dark theme, skeletons, toasts, empty/error states
- [x] Backend tests (mocked Yahoo + health + CSRF; auth gated on DB)
- [x] Frontend production build verified
- [x] Deployment configs (Render / Vercel)
- [x] Documentation set
- [ ] Local DB migrate + seed (needs `DATABASE_URL` credentials)
- [ ] End-to-end manual verification against live Postgres
- [ ] Production deploy + live URLs (not claimed until verified)
