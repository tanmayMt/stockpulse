const { prisma } = require('../config/db');
const yahoo = require('./yahooFinance.service');
const { upsertStockFromQuote, decimalToNumber } = require('./stock.service');
const { AppError } = require('../utils/AppError');

async function ensureStock(symbol) {
  const upper = symbol.toUpperCase();
  let stock = await prisma.stock.findUnique({ where: { symbol: upper } });
  if (stock) return stock;

  const quoteResult = await yahoo.fetchQuotes([upper]);
  const quote = quoteResult.quotes[0];
  if (!quote) {
    throw new AppError(`Stock symbol "${upper}" was not found.`, 404, 'SYMBOL_NOT_FOUND');
  }
  stock = await upsertStockFromQuote(quote);
  return stock;
}

async function getWatchlist(userId) {
  const entries = await prisma.watchlist.findMany({
    where: { userId },
    include: { stock: true },
    orderBy: { createdAt: 'desc' },
  });

  const symbols = entries.map((e) => e.stock.symbol);
  let meta = { disclaimer: yahoo.DISCLAIMER };

  if (symbols.length) {
    try {
      const quoteResult = await yahoo.fetchQuotes(symbols);
      meta = {
        stale: quoteResult.stale,
        cachedAt: quoteResult.cachedAt,
        retrievedAt: quoteResult.retrievedAt,
        disclaimer: yahoo.DISCLAIMER,
        warning: quoteResult.warning || null,
      };
      await Promise.all(quoteResult.quotes.map((q) => upsertStockFromQuote(q)));
    } catch (err) {
      meta.warning = err.message;
      meta.stale = true;
    }
  }

  const refreshed = await prisma.watchlist.findMany({
    where: { userId },
    include: { stock: true },
    orderBy: { createdAt: 'desc' },
  });

  return {
    items: refreshed.map((e) => ({
      id: e.id,
      addedAt: e.createdAt,
      symbol: e.stock.symbol,
      companyName: e.stock.companyName,
      exchange: e.stock.exchange,
      currency: e.stock.currency,
      market: e.stock.market,
      price: decimalToNumber(e.stock.latestPrice),
      change: decimalToNumber(e.stock.priceChange),
      changePercent: decimalToNumber(e.stock.percentageChange),
      quoteTimestamp: e.stock.quoteTimestamp,
      lastFetchedAt: e.stock.lastFetchedAt,
    })),
    meta,
  };
}

async function addToWatchlist(userId, symbol) {
  const stock = await ensureStock(String(symbol || '').trim().toUpperCase());

  const existing = await prisma.watchlist.findUnique({
    where: { userId_stockId: { userId, stockId: stock.id } },
  });
  if (existing) {
    throw new AppError('This stock is already on your watchlist.', 409, 'DUPLICATE_WATCHLIST');
  }

  const entry = await prisma.watchlist.create({
    data: { userId, stockId: stock.id },
    include: { stock: true },
  });

  return {
    id: entry.id,
    symbol: entry.stock.symbol,
    companyName: entry.stock.companyName,
    addedAt: entry.createdAt,
  };
}

async function removeFromWatchlist(userId, symbol) {
  const upper = decodeURIComponent(symbol).toUpperCase();
  const stock = await prisma.stock.findUnique({ where: { symbol: upper } });
  if (!stock) {
    throw new AppError('Watchlist entry not found.', 404, 'NOT_FOUND');
  }

  const entry = await prisma.watchlist.findUnique({
    where: { userId_stockId: { userId, stockId: stock.id } },
  });
  if (!entry) {
    throw new AppError('Watchlist entry not found.', 404, 'NOT_FOUND');
  }

  await prisma.watchlist.delete({ where: { id: entry.id } });
  return { symbol: upper, removed: true };
}

async function getWatchlistSymbols(userId) {
  const entries = await prisma.watchlist.findMany({
    where: { userId },
    include: { stock: { select: { symbol: true } } },
  });
  return entries.map((e) => e.stock.symbol);
}

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlistSymbols,
};
