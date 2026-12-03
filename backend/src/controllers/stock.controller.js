/**
 * Stock HTTP layer — attaches per-user `inWatchlist` flags when authenticated.
 */
const stockService = require('../services/stock.service');
const yahoo = require('../services/yahooFinance.service');
const watchlistService = require('../services/watchlist.service');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const result = await stockService.listStocks(req.query);
  let watchlistSymbols = [];
  if (req.user) {
    watchlistSymbols = await watchlistService.getWatchlistSymbols(req.user.id);
  }
  return success(
    res,
    {
      stocks: result.stocks.map((s) => ({
        ...s,
        inWatchlist: watchlistSymbols.includes(s.symbol),
      })),
      pagination: result.pagination,
    },
    result.meta
  );
});

const search = asyncHandler(async (req, res) => {
  const data = await yahoo.searchSymbols(req.query.q);
  return success(res, data);
});

const detail = asyncHandler(async (req, res) => {
  const data = await stockService.getStockDetail(req.params.symbol);
  let inWatchlist = false;
  if (req.user) {
    const symbols = await watchlistService.getWatchlistSymbols(req.user.id);
    inWatchlist = symbols.includes(data.symbol);
  }
  return success(res, { ...data, inWatchlist });
});

const history = asyncHandler(async (req, res) => {
  const data = await stockService.getStockHistory(req.params.symbol, req.query.range);
  return success(res, data);
});

module.exports = { list, search, detail, history };
