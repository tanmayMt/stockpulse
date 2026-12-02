import { createRequire } from 'module';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://user:pass@localhost:5432/stockpulse_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-32chars!!';

const require = createRequire(import.meta.url);

describe('Yahoo Finance service (mocked)', () => {
  const quote = vi.fn();
  const search = vi.fn();
  const historical = vi.fn();
  const chart = vi.fn();
  const quoteSummary = vi.fn();
  let service;
  let cache;

  beforeEach(() => {
    quote.mockReset();
    search.mockReset();
    historical.mockReset();
    chart.mockReset();
    quoteSummary.mockReset();

    // Use CommonJS require so we share the same module instance as the service
    service = require('../src/services/yahooFinance.service');
    ({ cache } = require('../src/utils/cache'));
    cache.clear();
    service.setYahooFinanceClient({ quote, search, historical, chart, quoteSummary });
  });

  afterEach(() => {
    service.resetYahooFinanceClient();
    cache.clear();
  });

  it('maps quote responses and caches results', async () => {
    quote.mockResolvedValue({
      symbol: 'AAPL',
      shortName: 'Apple',
      longName: 'Apple Inc.',
      currency: 'USD',
      exchange: 'NMS',
      fullExchangeName: 'NASDAQ',
      regularMarketPrice: 190.5,
      regularMarketChange: 1.2,
      regularMarketChangePercent: 0.63,
      regularMarketTime: Math.floor(Date.now() / 1000),
      marketCap: 3000000000000,
    });

    const first = await service.fetchQuotes(['AAPL']);
    expect(first.quotes[0].symbol).toBe('AAPL');
    expect(first.quotes[0].price).toBe(190.5);
    expect(first.stale).toBe(false);
    expect(first.disclaimer).toContain('Yahoo Finance');

    const second = await service.fetchQuotes(['AAPL']);
    expect(quote).toHaveBeenCalledTimes(1);
    expect(second.quotes[0].price).toBe(190.5);
  });

  it('returns stale cache when upstream fails', async () => {
    quote
      .mockResolvedValueOnce({
        symbol: 'MSFT',
        shortName: 'Microsoft',
        regularMarketPrice: 400,
        regularMarketChange: 2,
        regularMarketChangePercent: 0.5,
        regularMarketTime: Math.floor(Date.now() / 1000),
        currency: 'USD',
      })
      .mockRejectedValue(new Error('upstream down'));

    await service.fetchQuotes(['MSFT']);
    const key = 'quotes:MSFT';
    const entry = cache.store.get(key);
    expect(entry).toBeTruthy();
    entry.expiresAt = Date.now() - 1;

    const stale = await service.fetchQuotes(['MSFT']);
    expect(stale.stale).toBe(true);
    expect(stale.quotes[0].price).toBe(400);
    expect(stale.warning).toBeTruthy();
  });

  it('searches symbols via yahooFinance.search', async () => {
    search.mockResolvedValue({
      quotes: [
        { symbol: 'AAPL', shortname: 'Apple Inc.', quoteType: 'EQUITY', exchange: 'NMS' },
      ],
    });

    const result = await service.searchSymbols('apple');
    expect(result.results[0].symbol).toBe('AAPL');
  });
});
