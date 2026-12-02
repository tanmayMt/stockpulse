# Architecture

## Overview

StockPulse separates concerns into a React SPA and an Express API. All Yahoo Finance traffic stays on the server. PostgreSQL stores users, stock metadata, watchlists, optional price history samples, and application logs.

## Application architecture

```mermaid
flowchart LR
  U[User Browser] --> FE[React Vite Frontend]
  FE -->|HTTPS + cookies + CSRF| API[Express REST API]
  API --> MW[Auth / Validation / Rate limit]
  MW --> CTRL[Controllers]
  CTRL --> SVC[Services]
  SVC --> DB[(PostgreSQL via Prisma)]
  SVC --> YF[yahooFinance.service]
  YF --> CACHE[In-memory TTL cache]
  YF --> YHOO[Yahoo Finance]
```

## Module boundaries

| Layer | Responsibility |
| --- | --- |
| Routes | Path mapping only |
| Controllers | HTTP in/out |
| Services | Business logic and integrations |
| Prisma | Persistence |
| Frontend services | Axios API clients |
| Context | Auth, theme, toast, watchlist sync |

## Auth flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant API as Express
  participant DB as PostgreSQL
  B->>API: GET /api/csrf-token
  API-->>B: CSRF cookie + token
  B->>API: POST /api/auth/login + CSRF
  API->>DB: Verify user + bcrypt
  API-->>B: Set HttpOnly JWT cookie
  B->>API: GET /api/stocks (cookie)
  API-->>B: Quotes (via Yahoo service)
```

## Caching strategy

- Quote / search / history responses cached in-process for `CACHE_TTL_SECONDS` (default 60)
- Concurrent identical requests are deduplicated
- On upstream failure, previously cached payloads are returned with `stale: true`

## Key technical decisions

1. **Cookies over localStorage** for JWTs to reduce XSS token theft risk.
2. **Backend-only Yahoo access** to protect rate limits and keep secrets off the client.
3. **Prisma + PostgreSQL** for relational integrity on watchlists.
4. **No fake prices** — unavailable data is labeled, never invented.
