/**
 * Stock domain service — bridges Yahoo live quotes with Prisma persistence.
 *
 * Flow:
 * 1) Fetch quotes via yahooFinance.service (cached)
 * 2) Upsert Stock rows so explore/watchlist can query PostgreSQL
 * 3) Optionally sample OHLC into StockPriceHistory for durability / debugging
 *
 * Gainers/losers are ranked only within POPULAR_SYMBOLS (not the whole market).
 */
const { prisma } = require('../config/db');
const yahoo = require('./yahooFinance.service');
const { AppError } = require('../utils/AppError');

/** Seeded explore/dashboard universe (NSE `.NS` + major US tickers). */
const POPULAR_SYMBOLS = [
  'RELIANCE.NS',
  'TCS.NS',
  'INFY.NS',
  'HDFCBANK.NS',
  'SBIN.NS',
  'ICICIBANK.NS',
  'AAPL',
  'MSFT',
  'GOOGL',
  'NVDA',
  'AMZN',
  'TSLA',
];

/** Prisma Decimal → JSON-safe number for API responses. */
function decimalToNumber(v) {
  if (v == null) return null;
  return Number(v);
}

/** Guardrail against invalid Yahoo timestamps before writing DateTime columns. */
function toPrismaDate(value) {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getUTCFullYear();
  if (year < 1970 || year > 2100) return null;
  return date;
}

/** Persist latest quote fields; market inferred from Yahoo symbol suffix. */
async function upsertStockFromQuote(quote) {
  if (!quote?.symbol) return null;

  const market = quote.symbol.endsWith('.NS') || quote.symbol.endsWith('.BO') ? 'IN' : 'US';
  const quoteTimestamp = toPrismaDate(quote.quoteTimestamp);

  return prisma.stock.upsert({
    where: { symbol: quote.symbol },
    update: {
      companyName: quote.longName || quote.shortName || quote.symbol,
      exchange: quote.exchange,
      currency: quote.currency,
      market,
      latestPrice: quote.price,
      priceChange: quote.change,
      percentageChange: quote.changePercent,
      quoteTimestamp,
      lastFetchedAt: new Date(),
    },
    create: {
      symbol: quote.symbol,
      companyName: quote.longName || quote.shortName || quote.symbol,
      exchange: quote.exchange,
      currency: quote.currency,
      market,
      latestPrice: quote.price,
      priceChange: quote.change,
      percentageChange: quote.changePercent,
      quoteTimestamp,
      lastFetchedAt: new Date(),
    },
  });
}

async function listStocks({ page = 1, limit = 12, market, sort = 'name', order = 'asc', q } = {}) {
  const take = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const where = {};
  if (market && ['IN', 'US'].includes(market.toUpperCase())) {
    where.market = market.toUpperCase();
  }
  if (q) {
    where.OR = [
      { symbol: { contains: q.toUpperCase(), mode: 'insensitive' } },
      { companyName: { contains: q, mode: 'insensitive' } },
    ];
  }

  // Ensure seed universe exists and has fresh quotes when listing popular set
  const seeded = await prisma.stock.findMany({
    where: { symbol: { in: POPULAR_SYMBOLS } },
    select: { symbol: true },
  });
  if (seeded.length < POPULAR_SYMBOLS.length) {
    // Seed may not have run — ensure symbols exist without prices
    for (const symbol of POPULAR_SYMBOLS) {
      await prisma.stock.upsert({
        where: { symbol },
        update: {},
        create: {
          symbol,
          companyName: symbol,
          market: symbol.includes('.') ? 'IN' : 'US',
          currency: symbol.includes('.') ? 'INR' : 'USD',
        },
      });
    }
  }

  let quoteMeta = null;
  const marketCapBySymbol = {};
  try {
    const symbolsToFetch = q
      ? (
          await prisma.stock.findMany({
            where,
            select: { symbol: true },
            take: 50,
          })
        ).map((s) => s.symbol)
      : POPULAR_SYMBOLS;

    const quoteResult = await yahoo.fetchQuotes(symbolsToFetch.length ? symbolsToFetch : POPULAR_SYMBOLS);
    quoteMeta = {
      stale: quoteResult.stale,
      cachedAt: quoteResult.cachedAt,
      retrievedAt: quoteResult.retrievedAt,
      disclaimer: quoteResult.disclaimer,
      warning: quoteResult.warning || null,
    };
    await Promise.all(
      quoteResult.quotes.map(async (quote) => {
        if (quote?.symbol) marketCapBySymbol[quote.symbol] = quote.marketCap ?? null;
        await upsertStockFromQuote(quote);
      })
    );
  } catch (err) {
    quoteMeta = {
      stale: true,
      warning: err.message,
      disclaimer: yahoo.DISCLAIMER,
    };
  }

  // Prisma can order by persisted columns; marketCap lives only on the Yahoo quote map
  const orderByMap = {
    name: { companyName: order === 'desc' ? 'desc' : 'asc' },
    symbol: { symbol: order === 'desc' ? 'desc' : 'asc' },
    price: { latestPrice: order === 'desc' ? 'desc' : 'asc' },
    change: { percentageChange: order === 'desc' ? 'desc' : 'asc' },
    changePercent: { percentageChange: order === 'desc' ? 'desc' : 'asc' },
  };

  const total = await prisma.stock.count({ where });
  const pageNum = Math.max(Number(page) || 1, 1);
  let rows;

  if (sort === 'marketCap') {
    // marketCap is not a DB column — sort the filtered set in memory, then page
    const allRows = await prisma.stock.findMany({ where });
    const dir = order === 'desc' ? -1 : 1;
    allRows.sort((a, b) => {
      const aCap = marketCapBySymbol[a.symbol];
      const bCap = marketCapBySymbol[b.symbol];
      if (aCap == null && bCap == null) return 0;
      if (aCap == null) return 1;
      if (bCap == null) return -1;
      return (aCap - bCap) * dir;
    });
    rows = allRows.slice(skip, skip + take);
  } else {
    rows = await prisma.stock.findMany({
      where,
      skip,
      take,
      orderBy: orderByMap[sort] || orderByMap.name,
    });
  }

  return {
    stocks: rows.map((s) => ({
      id: s.id,
      symbol: s.symbol,
      companyName: s.companyName,
      exchange: s.exchange,
      currency: s.currency,
      market: s.market,
      price: decimalToNumber(s.latestPrice),
      change: decimalToNumber(s.priceChange),
      changePercent: decimalToNumber(s.percentageChange),
      marketCap: marketCapBySymbol[s.symbol] ?? null,
      quoteTimestamp: s.quoteTimestamp,
      lastFetchedAt: s.lastFetchedAt,
    })),
    pagination: {
      page: pageNum,
      limit: take,
      total,
      totalPages: Math.ceil(total / take) || 1,
    },
    meta: quoteMeta,
  };
}

async function getStockDetail(symbol) {
  const upper = decodeURIComponent(symbol).toUpperCase();

  let quoteResult;
  try {
    quoteResult = await yahoo.fetchQuotes([upper]);
  } catch (err) {
    throw err;
  }

  const quote = quoteResult.quotes[0];
  if (!quote || quote.price == null) {
    // Try DB fallback
    const dbStock = await prisma.stock.findUnique({ where: { symbol: upper } });
    if (dbStock?.latestPrice != null) {
      return {
        symbol: dbStock.symbol,
        companyName: dbStock.companyName,
        exchange: dbStock.exchange,
        currency: dbStock.currency,
        market: dbStock.market,
        price: decimalToNumber(dbStock.latestPrice),
        change: decimalToNumber(dbStock.priceChange),
        changePercent: decimalToNumber(dbStock.percentageChange),
        quoteTimestamp: dbStock.quoteTimestamp,
        lastFetchedAt: dbStock.lastFetchedAt,
        stale: true,
        warning: 'Live quote unavailable. Showing last known values.',
        disclaimer: yahoo.DISCLAIMER,
        company: null,
      };
    }
    throw new AppError(`Stock symbol "${upper}" was not found or has no available quote.`, 404, 'SYMBOL_NOT_FOUND');
  }

  await upsertStockFromQuote(quote);
  const company = await yahoo.getQuoteSummary(upper);

  return {
    ...quote,
    companyName: quote.longName || quote.shortName,
    market: upper.endsWith('.NS') || upper.endsWith('.BO') ? 'IN' : 'US',
    company,
    stale: quoteResult.stale,
    cachedAt: quoteResult.cachedAt,
    retrievedAt: quoteResult.retrievedAt,
    warning: quoteResult.warning || null,
    disclaimer: yahoo.DISCLAIMER,
  };
}

async function getStockHistory(symbol, range = '1mo') {
  const upper = decodeURIComponent(symbol).toUpperCase();
  if (!yahoo.RANGE_CONFIG[range]) {
    throw new AppError('Invalid range. Use 1d, 1w, 1mo, 3mo, 6mo, 1y, or 5y.', 400, 'INVALID_RANGE');
  }

  const history = await yahoo.getHistorical(upper, range);

  // Best-effort persistence of the last ~30 bars (unique on stockId+timestamp+interval)
  const stock = await prisma.stock.findUnique({ where: { symbol: upper } });
  if (stock && history.points?.length) {
    const interval = history.interval || '1d';
    const sample = history.points.slice(-30);
    for (const p of sample) {
      try {
        await prisma.stockPriceHistory.upsert({
          where: {
            stockId_timestamp_interval: {
              stockId: stock.id,
              timestamp: new Date(p.timestamp),
              interval,
            },
          },
          update: {
            open: p.open,
            high: p.high,
            low: p.low,
            close: p.close,
            volume: p.volume != null ? BigInt(p.volume) : null,
          },
          create: {
            stockId: stock.id,
            timestamp: new Date(p.timestamp),
            interval,
            open: p.open,
            high: p.high,
            low: p.low,
            close: p.close,
            volume: p.volume != null ? BigInt(p.volume) : null,
          },
        });
      } catch {
        // Non-fatal persistence issue
      }
    }
  }

  return history;
}

async function getGainersLosers(type = 'gainers', limit = 5) {
  // Scope: ranked by changePercent within POPULAR_SYMBOLS only — not full-exchange movers
  const quoteResult = await yahoo.fetchQuotes(POPULAR_SYMBOLS);
  await Promise.all(quoteResult.quotes.map((q) => upsertStockFromQuote(q)));

  const withChange = quoteResult.quotes
    .filter((q) => q && q.changePercent != null)
    .sort((a, b) =>
      type === 'gainers' ? b.changePercent - a.changePercent : a.changePercent - b.changePercent
    )
    .slice(0, limit)
    .map((q) => ({
      symbol: q.symbol,
      companyName: q.longName || q.shortName,
      price: q.price,
      change: q.change,
      changePercent: q.changePercent,
      currency: q.currency,
      exchange: q.exchange,
      quoteTimestamp: q.quoteTimestamp,
    }));

  return {
    items: withChange,
    scope:
      'Calculated from the StockPulse popular stock universe (Indian NSE + major US equities), not the entire market.',
    stale: quoteResult.stale,
    cachedAt: quoteResult.cachedAt,
    retrievedAt: quoteResult.retrievedAt,
    disclaimer: yahoo.DISCLAIMER,
    warning: quoteResult.warning || null,
  };
}

module.exports = {
  POPULAR_SYMBOLS,
  listStocks,
  getStockDetail,
  getStockHistory,
  getGainersLosers,
  upsertStockFromQuote,
  decimalToNumber,
};
