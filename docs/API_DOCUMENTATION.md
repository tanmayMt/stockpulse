# API documentation

Base URL (local): `http://localhost:5000/api`

All JSON responses use:

```json
{ "success": true, "data": {}, "meta": {} }
```

or

```json
{ "success": false, "error": { "message": "...", "code": "..." } }
```

Mutating requests require header `X-CSRF-Token` from `GET /api/csrf-token`. Authenticated routes accept the `token` HttpOnly cookie and/or `Authorization: Bearer <accessToken>` (returned by login/register for cross-origin clients).

## Auth

### POST `/auth/register`

Body: `{ fullName, email, password, confirmPassword }`  
Returns `201` + sets auth cookie.

### POST `/auth/login`

Body: `{ email, password, rememberMe? }`

### POST `/auth/logout`

Clears auth cookie.

### GET `/auth/me`

Returns current user.

## Market

### GET `/market/overview`

Index cards for `^NSEI`, `^BSESN`, `^NSEBANK`, `^GSPC`, `^IXIC` with sparklines when available.

### GET `/market/gainers` · `/market/losers`

Scoped to the StockPulse popular universe (explicitly labeled).

## Stocks

### GET `/stocks`

Query: `page`, `limit`, `market=IN|US`, `sort=name|price|change`, `order=asc|desc`, `q`

### GET `/stocks/search?q=`

Yahoo Finance search (debounced on the client).

### GET `/stocks/:symbol`

Quote + optional company profile.

### GET `/stocks/:symbol/history?range=`

Ranges: `1d`, `1w`, `1mo`, `3mo`, `6mo`, `1y`, `5y`

## Watchlist

### GET `/watchlist`

### POST `/watchlist` `{ symbol }`

`409` on duplicates.

### DELETE `/watchlist/:symbol`

User-scoped only.

## System

### GET `/health`

DB ping + last successful market fetch timestamp.

### GET `/csrf-token`

Issues a signed CSRF token in the response body (header-only validation; no CSRF cookie).
