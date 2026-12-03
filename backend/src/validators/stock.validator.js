/** Query/body schemas for stock explore, search, history, and watchlist add. */
const { z } = require('zod');

const listStocksSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(50).optional().default(12),
  market: z.enum(['IN', 'US', 'in', 'us']).optional().transform((v) => (v ? v.toUpperCase() : undefined)),
  // Explore UI uses changePercent / marketCap / symbol; `change` kept as an alias
  sort: z
    .enum(['name', 'symbol', 'price', 'change', 'changePercent', 'marketCap'])
    .optional()
    .default('name'),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
  q: z.string().trim().optional(),
});

const searchSchema = z.object({
  q: z.string().trim().min(1, 'Search query is required').max(100),
});

const historySchema = z.object({
  range: z.enum(['1d', '1w', '1mo', '3mo', '6mo', '1y', '5y']).optional().default('1mo'),
});

const watchlistAddSchema = z.object({
  symbol: z.string().trim().min(1).max(32),
});

module.exports = {
  listStocksSchema,
  searchSchema,
  historySchema,
  watchlistAddSchema,
};
