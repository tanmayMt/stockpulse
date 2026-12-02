# Yahoo Finance integration

## Library

StockPulse uses **`yahoo-finance2`** (currently v4.x) — an **unofficial** community Node.js client for Yahoo Finance endpoints.

Important limitations:

- Not affiliated with Yahoo
- Endpoints, fields, and rate limits can change without notice
- Quotes may be delayed or session-based
- Do not treat responses as guaranteed real-time or suitable for automated trading
- Respect Yahoo’s terms of use and avoid abusive request volume

## Initialization

```js
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
```

## Service surface

File: `backend/src/services/yahooFinance.service.js`

| Method | Purpose |
| --- | --- |
| `fetchQuotes(symbols)` | Batch/single quotes |
| `searchSymbols(q)` | Symbol search |
| `getHistorical(symbol, range)` | Chart/historical points |
| `getQuoteSummary(symbol)` | Company profile modules |
| `getMarketOverview()` | Configured market indices |

## Resilience

- Request retries with exponential backoff for transient/429/5xx failures
- In-memory TTL cache (`CACHE_TTL_SECONDS`, default 60)
- Request deduplication for identical in-flight keys
- On failure: return stale cache when present and set `stale: true` + warning
- Never invent prices

## Frontend policy

The React app only talks to `/api/*`. It never imports or calls Yahoo Finance directly.

## User-facing disclaimer

> Market data provided by Yahoo Finance. Prices may be delayed or reflect the latest available trading session.

The UI also distinguishes **quote timestamp** (market/session time from Yahoo) from **application retrieval timestamp**.
