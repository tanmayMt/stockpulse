const watchlistService = require('../services/watchlist.service');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const data = await watchlistService.getWatchlist(req.user.id);
  return success(res, { items: data.items }, data.meta);
});

const add = asyncHandler(async (req, res) => {
  const entry = await watchlistService.addToWatchlist(req.user.id, req.body.symbol);
  return success(res, entry, null, 201);
});

const remove = asyncHandler(async (req, res) => {
  const result = await watchlistService.removeFromWatchlist(req.user.id, req.params.symbol);
  return success(res, result);
});

module.exports = { list, add, remove };
