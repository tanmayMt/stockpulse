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

  return success(res, {
    status: database === 'ok' ? 'healthy' : 'degraded',
    database,
    lastSuccessfulMarketFetchAt: yahoo.getLastSuccessfulFetchAt(),
    timestamp: new Date().toISOString(),
    disclaimer: yahoo.DISCLAIMER,
  });
});

module.exports = { health };
