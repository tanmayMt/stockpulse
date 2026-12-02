# Demo video script (3–5 minutes)

## 0:00–0:20 — Intro

“This is StockPulse, a full-stack market dashboard built with React, Express, Prisma, PostgreSQL, and Yahoo Finance via yahoo-finance2.”

## 0:20–0:50 — Auth

1. Open the register page.
2. Create an account (show validation briefly).
3. Note the session is cookie-based — no token visible in localStorage.
4. Show logout and login again.

## 0:50–2:00 — Dashboard

1. Point out index cards: NIFTY 50, SENSEX, NIFTY BANK, S&P 500, NASDAQ.
2. Highlight green/red change **with signs/labels**.
3. Mention the Yahoo Finance disclaimer and timestamps.
4. Scroll gainers/losers and clarify they are scoped to the popular universe.

## 2:00–3:00 — Explore + details

1. Open Explore Stocks.
2. Filter Indian vs US, sort by % change.
3. Search from the top bar (debounced Yahoo search).
4. Open a stock details page; switch chart ranges 1D → 1Y.

## 3:00–3:40 — Watchlist

1. Add a stock to the watchlist.
2. Show it on My Watchlist and the dashboard preview.
3. Refresh the page to prove PostgreSQL persistence.
4. Remove it and show duplicate prevention if adding twice.

## 3:40–4:20 — Architecture / security (narrate)

“Backend owns Yahoo calls, caching, JWT cookies, CSRF, Helmet, and Zod validation. Frontend is a secure SPA with protected routes.”

## 4:20–4:45 — Close

“No hardcoded prices, no trading features — assignment requirements only. Thanks for watching.”
