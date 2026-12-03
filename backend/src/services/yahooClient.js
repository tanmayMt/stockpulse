/**
 * Shared Yahoo Finance client (yahoo-finance2).
 *
 * Integration method: unofficial Node client wrapping Yahoo’s public quote/chart/
 * search/historical endpoints — not an official Yahoo partner API.
 *
 * Data freshness / limitations:
 * - Quotes are often delayed (commonly ~15 minutes depending on exchange/feed)
 * - Availability varies by cloud egress IP; datacenter hosts may see throttling
 * - Not suitable as a source of truth for trading / investment advice
 *
 * Browser-like User-Agent reduces empty/blocked responses on hosts such as Render.
 */
const YahooFinance = require('yahoo-finance2').default;

const yahooFinance = new YahooFinance({
  suppressNotices: ['yahooSurvey', 'ripHistorical'],
  fetchOptions: {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      Accept: 'application/json,text/plain,*/*',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  },
});

module.exports = { yahooFinance };
