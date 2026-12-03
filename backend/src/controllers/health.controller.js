/**
 * Liveness/readiness style health check.
 * Optional `?probe=1` hits Yahoo once (expensive) for ops diagnostics.
 */
const { prisma } = require('../config/db');
const yahoo = require('../services/yahooFinance.service');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

const health = asyncHandler(async (req, res) => {
  let database = 'ok';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = 'error';
  }

  let yahooStatus = 'skipped';
  if (String(req.query.probe || '') === '1') {
    try {
      const result = await yahoo.fetchQuotes(['AAPL']);
      yahooStatus = result.quotes?.[0]?.price != null ? 'ok' : 'empty';
    } catch (err) {
      yahooStatus = `error:${err.message}`;
    }
  }

  return success(res, {
    status: database === 'ok' ? 'healthy' : 'degraded',
    database,
    yahoo: yahooStatus,
    lastSuccessfulMarketFetchAt: yahoo.getLastSuccessfulFetchAt(),
    timestamp: new Date().toISOString(),
    disclaimer: yahoo.DISCLAIMER,
  });
});

module.exports = { health };
