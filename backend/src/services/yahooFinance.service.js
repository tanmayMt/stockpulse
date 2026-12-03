/**
 * Centralized Yahoo Finance integration (yahoo-finance2).
 * All market data requests from the app must go through this service.
 *
 * Capabilities used: quote, chart, historical, search, quoteSummary.
 * Caching: in-memory TTL (CACHE_TTL_SECONDS) + stale fallback when Yahoo fails.
 * Resilience: exponential backoff retries for 429 / timeouts / 5xx; request dedupe.
 *
 * Price math:
 * - Prefer Yahoo’s regularMarketChange / ChangePercent when present
 * - Chart fallback derives change from last two daily closes
 *
 * yahoo-finance2 is unofficial. Do not claim real-time quotes unless verified.
 */
const yahooClient = require('./yahooClient');
const { env } = require('../config/env');
const { cache } = require('../utils/cache');
const { AppError } = require('../utils/AppError');
const { logEvent, consoleLog } = require('../utils/logger');

// Mutable for unit tests — production always uses yahooClient.yahooFinance
let yahooFinance = yahooClient.yahooFinance;

function setYahooFinanceClient(client) {
  yahooFinance = client;
}

function resetYahooFinanceClient() {
  yahooFinance = yahooClient.yahooFinance;
}

/** Dashboard benchmark indices (Yahoo ticker symbols). */
const INDEX_SYMBOLS = [
  { symbol: '^NSEI', name: 'NIFTY 50', market: 'IN' },
  { symbol: '^BSESN', name: 'SENSEX', market: 'IN' },
  { symbol: '^NSEBANK', name: 'NIFTY BANK', market: 'IN' },
  { symbol: '^GSPC', name: 'S&P 500', market: 'US' },
  { symbol: '^IXIC', name: 'NASDAQ Composite', market: 'US' },
];

/**
 * History window → Yahoo interval mapping.
 * Short ranges use chart() for denser intraday bars; longer ranges use historical().
 */
const RANGE_CONFIG = {
  '1d': { period1Days: 1, interval: '5m', chartInterval: '5m' },
  '1w': { period1Days: 7, interval: '1d', chartInterval: '30m' },
  '1mo': { period1Days: 30, interval: '1d', chartInterval: '1d' },
  '3mo': { period1Days: 90, interval: '1d', chartInterval: '1d' },
  '6mo': { period1Days: 180, interval: '1d', chartInterval: '1d' },
  '1y': { period1Days: 365, interval: '1d', chartInterval: '1d' },
  '5y': { period1Days: 365 * 5, interval: '1wk', chartInterval: '1wk' },
};

const DISCLAIMER =
  'Market data provided by Yahoo Finance. Prices may be delayed or reflect the latest available trading session.';

let lastSuccessfulFetchAt = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry transient Yahoo / network failures with exponential backoff + jitter. */
async function withRetry(fn, { retries = 2, baseDelayMs = 400 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = err?.response?.status || err?.statusCode;
      const isRateLimit = status === 429;
      const isTransient =
        isRateLimit ||
        err?.code === 'ETIMEDOUT' ||
        err?.code === 'ECONNRESET' ||
        err?.name === 'TimeoutError' ||
        (status && status >= 500);

      if (!isTransient || attempt === retries) break;
      const delay = baseDelayMs * 2 ** attempt + Math.floor(Math.random() * 100);
      await sleep(delay);
    }
  }
  throw lastError;
}

/**
 * yahoo-finance2 v3+/v4 usually returns market times as Date objects.
 * Older paths may return unix seconds. Never multiply a Date by 1000.
 */
function toIsoTimestamp(value) {
  if (value == null || value === '') return null;

  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'number') {
    // Seconds vs milliseconds heuristic
    date = new Date(value < 1e12 ? value * 1000 : value);
  } else if (typeof value === 'string') {
    date = new Date(value);
  } else {
    return null;
  }

  if (Number.isNaN(date.getTime())) return null;

  // Guard against absurd dates (e.g. accidental *1000 on ms timestamps)
  const year = date.getUTCFullYear();
  if (year < 1970 || year > 2100) return null;

  return date.toISOString();
}

/** Normalize yahoo-finance2 quote objects into the StockPulse quote DTO. */
function mapQuote(q) {
  if (!q) return null;
  // Prefer regular session; fall back to post/pre when regular is missing (after-hours)
  const price = q.regularMarketPrice ?? q.postMarketPrice ?? q.preMarketPrice ?? null;
  const change = q.regularMarketChange ?? null;
  const changePercent = q.regularMarketChangePercent ?? null;
  const quoteTime =
    q.regularMarketTime ||
    q.postMarketTime ||
    q.preMarketTime ||
    null;

  return {
    symbol: q.symbol,
    shortName: q.shortName || q.longName || q.symbol,
    longName: q.longName || q.shortName || q.symbol,
    exchange: q.fullExchangeName || q.exchange || null,
    currency: q.currency || null,
    marketState: q.marketState || null,
    price,
    change,
    changePercent,
    previousClose: q.regularMarketPreviousClose ?? null,
    open: q.regularMarketOpen ?? null,
    dayHigh: q.regularMarketDayHigh ?? null,
    dayLow: q.regularMarketDayLow ?? null,
    fiftyTwoWeekHigh: q.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: q.fiftyTwoWeekLow ?? null,
    volume: q.regularMarketVolume ?? null,
    marketCap: q.marketCap ?? null,
    quoteTimestamp: toIsoTimestamp(quoteTime),
  };
}

/**
 * Fallback quote builder when quote() is empty/blocked.
 * Derives last price and day change from the last two daily chart closes.
 */
async function quoteFromChart(symbol) {
  const period1 = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
  const chart = await yahooFinance.chart(symbol, { period1, interval: '1d' });
  const points = (chart?.quotes || []).filter((p) => p && p.close != null);
  if (!points.length) return null;
  const last = points[points.length - 1];
  const prev = points.length > 1 ? points[points.length - 2] : null;
  const price = last.close;
  const previousClose = prev?.close ?? null;
  const change = previousClose != null ? price - previousClose : null;
  const changePercent =
    previousClose != null && previousClose !== 0 ? (change / previousClose) * 100 : null;
  const meta = chart?.meta || {};

  return {
    symbol,
    shortName: meta.shortName || meta.symbol || symbol,
    longName: meta.longName || meta.shortName || symbol,
    exchange: meta.exchangeName || meta.fullExchangeName || null,
    currency: meta.currency || null,
    marketState: meta.marketState || null,
    price,
    change,
    changePercent,
    previousClose,
    open: last.open ?? null,
    dayHigh: last.high ?? null,
    dayLow: last.low ?? null,
    fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh ?? null,
    fiftyTwoWeekLow: meta.fiftyTwoWeekLow ?? null,
    volume: last.volume ?? null,
    marketCap: meta.marketCap ?? null,
    quoteTimestamp: toIsoTimestamp(last.date || meta.regularMarketTime),
  };
}

/**
 * Fetch strategy: batch quote → per-symbol quote → chart fallback.
 * Cloud IPs often fail the batch path while single-symbol still works.
 */
async function fetchQuoteList(symbols) {
  // 1) Batch quote
  try {
    const result = await yahooFinance.quote(symbols);
    const list = Array.isArray(result) ? result : [result];
    const mapped = list.map(mapQuote).filter((q) => q && q.price != null);
    if (mapped.length) return mapped;
  } catch (err) {
    consoleLog('warn', 'Batch quote failed, trying per-symbol', { message: err.message });
  }

  // 2) Per-symbol quote, then chart fallback (helps on cloud IPs)
  const collected = [];
  for (const symbol of symbols) {
    try {
      const result = await yahooFinance.quote(symbol);
      const mapped = mapQuote(Array.isArray(result) ? result[0] : result);
      if (mapped?.price != null) {
        collected.push(mapped);
        continue;
      }
    } catch {
      // fall through to chart
    }
    try {
      const fromChart = await quoteFromChart(symbol);
      if (fromChart?.price != null) collected.push(fromChart);
    } catch (err) {
      consoleLog('warn', `Quote/chart failed for ${symbol}`, { message: err.message });
    }
  }
  return collected;
}

/**
 * Public quote entry point with TTL cache and stale-on-error semantics.
 * Concurrent identical requests share one in-flight Yahoo call via cache.dedupe.
 */
async function fetchQuotes(symbols) {
  const unique = [...new Set(symbols.filter(Boolean))];
  if (!unique.length) return [];

  const cacheKey = `quotes:${unique.slice().sort().join(',')}`;
  const fresh = cache.getFresh(cacheKey);
  if (fresh) {
    return {
      quotes: fresh.value,
      stale: false,
      cachedAt: fresh.cachedAt,
      retrievedAt: fresh.cachedAt,
      disclaimer: DISCLAIMER,
    };
  }

  try {
    const quotes = await cache.dedupe(cacheKey, async () =>
      withRetry(async () => {
        const list = await fetchQuoteList(unique);
        if (!list.length) {
          throw new Error('Yahoo Finance returned no usable quotes');
        }
        return list;
      })
    );

    lastSuccessfulFetchAt = new Date().toISOString();
    cache.set(cacheKey, quotes, env.CACHE_TTL_SECONDS);
    await logEvent('YAHOO_QUOTE', 'SUCCESS', `Fetched quotes for ${quotes.length}/${unique.length} symbol(s)`);

    return {
      quotes,
      stale: false,
      cachedAt: lastSuccessfulFetchAt,
      retrievedAt: lastSuccessfulFetchAt,
      disclaimer: DISCLAIMER,
    };
  } catch (err) {
    consoleLog('warn', 'Yahoo quote failed', { message: err.message });
    await logEvent('YAHOO_QUOTE', 'ERROR', err.message);

    // Prefer last-known quotes over a hard 503 so the UI can stay informative
    const stale = cache.getStale(cacheKey);
    if (stale) {
      return {
        quotes: stale.value,
        stale: true,
        cachedAt: stale.cachedAt,
        retrievedAt: new Date().toISOString(),
        disclaimer: DISCLAIMER,
        warning: 'Serving previously cached market data because Yahoo Finance is temporarily unavailable.',
      };
    }

    throw new AppError(
      'Market data is currently unavailable from Yahoo Finance.',
      503,
      'YAHOO_UNAVAILABLE'
    );
  }
}

async function searchSymbols(query) {
  const q = String(query || '').trim();
  if (!q) return { results: [], disclaimer: DISCLAIMER };

  const cacheKey = `search:${q.toLowerCase()}`;
  const fresh = cache.getFresh(cacheKey);
  if (fresh) {
    return { results: fresh.value, stale: false, cachedAt: fresh.cachedAt, disclaimer: DISCLAIMER };
  }

  try {
    const data = await cache.dedupe(cacheKey, async () =>
      withRetry(async () => {
        const result = await yahooFinance.search(q, { quotesCount: 20, newsCount: 0 });
        return (result.quotes || [])
          .filter((item) => item.symbol && (item.quoteType === 'EQUITY' || item.quoteType === 'ETF' || !item.quoteType))
          .map((item) => ({
            symbol: item.symbol,
            shortName: item.shortname || item.longname || item.symbol,
            longName: item.longname || item.shortname || item.symbol,
            exchange: item.exchange || item.exchDisp || null,
            type: item.quoteType || null,
          }));
      })
    );

    lastSuccessfulFetchAt = new Date().toISOString();
    cache.set(cacheKey, data, Math.min(env.CACHE_TTL_SECONDS, 120));
    return { results: data, stale: false, cachedAt: lastSuccessfulFetchAt, disclaimer: DISCLAIMER };
  } catch (err) {
    await logEvent('YAHOO_SEARCH', 'ERROR', err.message);
    const stale = cache.getStale(cacheKey);
    if (stale) {
      return {
        results: stale.value,
        stale: true,
        cachedAt: stale.cachedAt,
        disclaimer: DISCLAIMER,
        warning: 'Serving previously cached search results.',
      };
    }
    throw new AppError('Stock search is temporarily unavailable.', 503, 'YAHOO_UNAVAILABLE');
  }
}

/**
 * OHLC history for charts. Short ranges prefer chart(); longer ranges use historical().
 * Returned `points` power StockPriceChart; a sample may also be persisted by stock.service.
 */
async function getHistorical(symbol, range = '1mo') {
  const cfg = RANGE_CONFIG[range] || RANGE_CONFIG['1mo'];
  const cacheKey = `history:${symbol}:${range}`;
  const fresh = cache.getFresh(cacheKey);
  if (fresh) {
    return { ...fresh.value, stale: false, cachedAt: fresh.cachedAt, disclaimer: DISCLAIMER };
  }

  const period2 = new Date();
  const period1 = new Date(Date.now() - cfg.period1Days * 24 * 60 * 60 * 1000);

  try {
    const points = await cache.dedupe(cacheKey, async () =>
      withRetry(async () => {
        // Prefer chart module for intraday ranges; fall back to historical
        if (['1d', '1w'].includes(range)) {
          try {
            const chart = await yahooFinance.chart(symbol, {
              period1,
              period2,
              interval: cfg.chartInterval,
            });
            const quotes = chart?.quotes || [];
            return quotes
              .filter((p) => p && p.close != null)
              .map((p) => ({
                timestamp: new Date(p.date).toISOString(),
                open: p.open,
                high: p.high,
                low: p.low,
                close: p.close,
                volume: p.volume ?? null,
              }));
          } catch {
            // fall through to historical
          }
        }

        const rows = await yahooFinance.historical(symbol, {
          period1,
          period2,
          interval: cfg.interval,
        });
        return (rows || []).map((p) => ({
          timestamp: new Date(p.date).toISOString(),
          open: p.open,
          high: p.high,
          low: p.low,
          close: p.close,
          volume: p.volume ?? null,
        }));
      })
    );

    lastSuccessfulFetchAt = new Date().toISOString();
    const payload = {
      symbol,
      range,
      interval: cfg.chartInterval || cfg.interval,
      points,
    };
    cache.set(cacheKey, payload, env.CACHE_TTL_SECONDS);
    return { ...payload, stale: false, cachedAt: lastSuccessfulFetchAt, disclaimer: DISCLAIMER };
  } catch (err) {
    await logEvent('YAHOO_HISTORY', 'ERROR', `${symbol}: ${err.message}`);
    const stale = cache.getStale(cacheKey);
    if (stale) {
      return {
        ...stale.value,
        stale: true,
        cachedAt: stale.cachedAt,
        disclaimer: DISCLAIMER,
        warning: 'Serving previously cached historical data.',
      };
    }
    throw new AppError(
      `Historical data for ${symbol} is currently unavailable.`,
      503,
      'YAHOO_UNAVAILABLE'
    );
  }
}

async function getQuoteSummary(symbol) {
  const cacheKey = `summary:${symbol}`;
  const fresh = cache.getFresh(cacheKey);
  if (fresh) {
    return { ...fresh.value, stale: false, cachedAt: fresh.cachedAt, disclaimer: DISCLAIMER };
  }

  try {
    const summary = await cache.dedupe(cacheKey, async () =>
      withRetry(async () => {
        const result = await yahooFinance.quoteSummary(symbol, {
          modules: ['price', 'summaryProfile', 'summaryDetail'],
        });
        const price = result.price || {};
        const profile = result.summaryProfile || {};
        const detail = result.summaryDetail || {};

        return {
          symbol: price.symbol || symbol,
          shortName: price.shortName || price.longName || symbol,
          longName: price.longName || price.shortName || symbol,
          exchange: price.exchangeName || price.exchange || null,
          currency: price.currency || detail.currency || null,
          sector: profile.sector || null,
          industry: profile.industry || null,
          website: profile.website || null,
          description: profile.longBusinessSummary || null,
          country: profile.country || null,
          fullTimeEmployees: profile.fullTimeEmployees || null,
          marketCap: price.marketCap || detail.marketCap || null,
        };
      })
    );

    lastSuccessfulFetchAt = new Date().toISOString();
    cache.set(cacheKey, summary, env.CACHE_TTL_SECONDS * 5);
    return { ...summary, stale: false, cachedAt: lastSuccessfulFetchAt, disclaimer: DISCLAIMER };
  } catch (err) {
    await logEvent('YAHOO_SUMMARY', 'ERROR', `${symbol}: ${err.message}`);
    const stale = cache.getStale(cacheKey);
    if (stale) {
      return {
        ...stale.value,
        stale: true,
        cachedAt: stale.cachedAt,
        disclaimer: DISCLAIMER,
        warning: 'Serving previously cached company information.',
      };
    }
    // Company info is optional — return null rather than failing the whole page
    return null;
  }
}

/** Dashboard payload: index quotes + last ~20 closes as sparkline points. */
async function getMarketOverview() {
  const symbols = INDEX_SYMBOLS.map((i) => i.symbol);
  const quoteResult = await fetchQuotes(symbols);
  const bySymbol = Object.fromEntries(quoteResult.quotes.map((q) => [q.symbol, q]));

  // Sparklines in parallel so one slow index doesn't block the whole dashboard
  const sparkResults = await Promise.allSettled(
    INDEX_SYMBOLS.map(async (idx) => {
      const hist = await getHistorical(idx.symbol, '1mo');
      return (hist.points || []).slice(-20).map((p) => ({
        t: p.timestamp,
        v: p.close,
      }));
    })
  );

  const indices = INDEX_SYMBOLS.map((idx, i) => {
    const q = bySymbol[idx.symbol];
    const sparkline = sparkResults[i].status === 'fulfilled' ? sparkResults[i].value : [];
    return {
      symbol: idx.symbol,
      name: idx.name,
      market: idx.market,
      price: q?.price ?? null,
      change: q?.change ?? null,
      changePercent: q?.changePercent ?? null,
      currency: q?.currency ?? null,
      quoteTimestamp: q?.quoteTimestamp ?? null,
      sparkline,
      available: q?.price != null,
    };
  });

  return {
    indices,
    stale: quoteResult.stale,
    cachedAt: quoteResult.cachedAt,
    retrievedAt: quoteResult.retrievedAt,
    lastSuccessfulFetchAt,
    disclaimer: DISCLAIMER,
    warning: quoteResult.warning || null,
  };
}

function getLastSuccessfulFetchAt() {
  return lastSuccessfulFetchAt;
}

function getIndexSymbols() {
  return INDEX_SYMBOLS;
}

function getRangeConfig() {
  return RANGE_CONFIG;
}

module.exports = {
  fetchQuotes,
  searchSymbols,
  getHistorical,
  getQuoteSummary,
  getMarketOverview,
  getLastSuccessfulFetchAt,
  getIndexSymbols,
  getRangeConfig,
  setYahooFinanceClient,
  resetYahooFinanceClient,
  DISCLAIMER,
  INDEX_SYMBOLS,
  RANGE_CONFIG,
};
