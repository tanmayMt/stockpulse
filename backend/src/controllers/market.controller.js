/** Market overview + scoped gainers/losers (popular universe only). */
const yahoo = require('../services/yahooFinance.service');
const stockService = require('../services/stock.service');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

const overview = asyncHandler(async (req, res) => {
  const data = await yahoo.getMarketOverview();
  return success(res, data);
});

const gainers = asyncHandler(async (req, res) => {
  const data = await stockService.getGainersLosers('gainers', Number(req.query.limit) || 5);
  return success(res, data);
});

const losers = asyncHandler(async (req, res) => {
  const data = await stockService.getGainersLosers('losers', Number(req.query.limit) || 5);
  return success(res, data);
});

module.exports = { overview, gainers, losers };
