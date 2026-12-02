# StockPulse
StockPulse provides authenticated users with a market overview, stock explorer, historical charts, and a persistent personal watchlist. Market data is retrieved server-side from Yahoo Finance via the unofficial `yahoo-finance2` library.

## Application purpose

Give investors and interview reviewers a clean, secure dashboard for **latest available** Indian and US equity quotes — not a brokerage or trading platform.

## Features

- Register / login with bcrypt password hashing and JWT HttpOnly cookies
- CSRF protection, Helmet, CORS lockdown, and auth rate limiting
- Market overview for NIFTY 50, SENSEX, NIFTY BANK, S&P 500, NASDAQ
- Popular stocks explorer with search, sort, pagination, and market filters
- Stock details with Recharts historical ranges (1D–5Y)
- Persistent PostgreSQL watchlists (per-user, duplicate-safe)
- Light / dark theme, loading skeletons, toasts, empty and error states
- Stale-cache fallback when Yahoo Finance is temporarily unavailable

## Technology stack

| Layer | Stack |
| --- | --- |
| Frontend | React (Vite), JavaScript, Tailwind CSS, React Router, Axios, Recharts, Lucide |
| Backend | Node.js, Express, JWT, bcrypt, Zod, Helmet, CSRF |
| ORM / DB | Prisma + PostgreSQL (Neon-ready) |
| Market data | `yahoo-finance2` (backend only) |
| Deploy | Vercel (frontend), Render (backend), Neon (database) |

## Architecture

```text
Browser (React)  --cookie+CSRF-->  Express API  -->  Prisma/PostgreSQL
                                      |
                                      +--> yahoo-finance2 --> Yahoo Finance
```

See `docs/ARCHITECTURE.md` for diagrams and module boundaries.

## Project structure

```text
stockpulse/
├── frontend/          # Vite React app (port 3000)
├── backend/           # Express API (port 5000)
├── docs/              # Architecture, API, deployment, interview notes
├── .gitignore
└── README.md
```

## Local installation

### Prerequisites

- Node.js 18+ (22 recommended)
- PostgreSQL database (local or Neon)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit DATABASE_URL, JWT_SECRET, CSRF_SECRET
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000

### Exact commands (from repo root)

```bash
cd backend && npm install && npx prisma migrate deploy && npm run prisma:seed && npm run dev
# new terminal
cd frontend && npm install && npm run dev
```

## Environment configuration

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASSWORD@HOST-pooler:5432/stockpulse?sslmode=require
DIRECT_URL=postgresql://USER:PASSWORD@HOST:5432/stockpulse?sslmode=require
JWT_SECRET=change-me-to-a-long-random-secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:3000
CACHE_TTL_SECONDS=60
COOKIE_SECURE=false
CSRF_SECRET=change-me-to-another-long-random-secret
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit real `.env` files.

## Database setup

1. Create an empty PostgreSQL database.
2. Set `DATABASE_URL` in `backend/.env`.
3. Run `npx prisma migrate deploy`.
4. Run `npm run prisma:seed` to insert stock **symbols/metadata only** (no fake prices).

## REST API (summary)

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | CSRF |
| POST | `/api/auth/login` | CSRF |
| POST | `/api/auth/logout` | Cookie + CSRF |
| GET | `/api/auth/me` | Cookie |
| GET | `/api/market/overview` | Cookie |
| GET | `/api/market/gainers` | Cookie |
| GET | `/api/market/losers` | Cookie |
| GET | `/api/stocks` | Cookie |
| GET | `/api/stocks/search?q=` | Cookie |
| GET | `/api/stocks/:symbol` | Cookie |
| GET | `/api/stocks/:symbol/history?range=` | Cookie |
| GET | `/api/watchlist` | Cookie |
| POST | `/api/watchlist` | Cookie + CSRF |
| DELETE | `/api/watchlist/:symbol` | Cookie + CSRF |
| GET | `/api/health` | Public |
| GET | `/api/csrf-token` | Public |

Full reference: `docs/API_DOCUMENTATION.md`

## Yahoo Finance integration

- Centralized in `backend/src/services/yahooFinance.service.js`
- Uses `new YahooFinance()` (v3+/v4 API)
- Quotes, search, historical/chart, quoteSummary
- 60s cache, retries with backoff, dedupe, stale fallback
- Frontend never calls Yahoo directly

**Disclaimer shown in UI:** Market data provided by Yahoo Finance. Prices may be delayed or reflect the latest available trading session.

`yahoo-finance2` is unofficial. See `docs/YAHOO_FINANCE_INTEGRATION.md`.

## Security implementation

- bcrypt password hashes (cost 12)
- JWT in HttpOnly cookies (`Secure` + `SameSite` tuned per environment)
- Signed header CSRF tokens for mutating requests (`X-CSRF-Token`)
- Helmet, restricted CORS, Zod validation, Prisma parameterized queries
- Auth rate limiting

## Testing

```bash
cd backend
npm test
```

- Unit tests mock Yahoo Finance responses
- Auth integration tests run when `DATABASE_URL` is set

```bash
cd frontend
npm run build
```

## Deployment

See `docs/DEPLOYMENT_GUIDE.md`.

- Frontend: Vercel (Root Directory `frontend`)
- Backend: Render (Root Directory **`backend`**)
- Database: Neon PostgreSQL

### Render commands (backend)

```text
Root Directory: backend
Build Command:  npm ci && npx prisma generate && npx prisma migrate deploy
Start Command:  npm start
Node version:   22
```

Set both `DATABASE_URL` (pooled) and `DIRECT_URL` (direct, no `-pooler`) from Neon.  
Do not put `prisma migrate deploy` in the Start Command — that causes `P1002` advisory lock timeouts.

`backend/package-lock.json` must be committed (`npm ci` fails without it).

**GitHub repository:** _placeholder – add after push_  
**Live demo:** _placeholder – add after verified deployment_

## Documentation index

- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/API_DOCUMENTATION.md`
- `docs/YAHOO_FINANCE_INTEGRATION.md`
- `docs/DEPLOYMENT_GUIDE.md`
- `docs/INTERVIEW_PREPARATION.md`
- `docs/DEMO_VIDEO_SCRIPT.md`

## License

Assignment / educational use.
