# Interview preparation

Talking points grounded in the actual StockPulse codebase.

## Why this stack?

- React + Vite for a fast SPA interview demo
- Express for clear REST layering (routes → controllers → services)
- Prisma for typed-ish schema migrations without raw SQL in app code
- PostgreSQL because watchlists are relational (user ↔ stock M:N)
- `yahoo-finance2` because Yahoo has no simple official free quote SDK for this assignment

## Authentication flow (explain on a whiteboard)

1. Client loads CSRF token (`GET /api/csrf-token`)
2. Register/login validated with Zod
3. Password hashed with bcrypt (cost 12)
4. JWT signed with `JWT_SECRET`, stored in **HttpOnly** cookie
5. `authenticate` middleware reads cookie, verifies JWT, loads user
6. Logout clears cookie; protected routes return 401 afterward

Why not localStorage? XSS can steal tokens from JS-accessible storage. HttpOnly cookies are not readable by scripts.

## CSRF

Cookie auth is vulnerable to cross-site form posts. StockPulse issues a **signed header CSRF token** from `GET /api/csrf-token`. Mutating requests must send it as `X-CSRF-Token`. Attackers cannot read the token cross-origin (CORS) and cannot set custom headers with classic form CSRF, so no CSRF cookie is required (important when browsers block third-party cookies).

## Database relationships

- User 1—N Watchlist
- Stock 1—N Watchlist
- Unique `(userId, stockId)` prevents duplicates
- StockPriceHistory optional persistence of recent bars for audit/demo

## Yahoo integration & caching

- All calls centralized in `yahooFinance.service.js`
- TTL cache + in-flight dedupe reduce rate-limit risk
- Failures return stale cache with explicit labeling — never mock prices in production paths
- Automated tests mock the library; the live app does not

## Error handling

- `AppError` for operational errors
- Central `errorHandler` maps Zod / CSRF / unknown errors
- Frontend shows error states + toast messages without dumping stack traces

## What we intentionally did not build

- No buy/sell, payments, or brokerage
- No claim of real-time guaranteed quotes
- No MongoDB / Firebase / SQLite

## Likely interviewer questions

| Question | Answer cue |
| --- | --- |
| How do you keep watchlists private? | Queries always filter by `req.user.id` |
| What if Yahoo is down? | Stale cache or unavailable message |
| How is search debounced? | Frontend `useDebounce` before `/stocks/search` |
| How are chart ranges mapped? | `RANGE_CONFIG` chooses interval + period |
| How would you scale cache? | Move MemoryCache to Redis |
