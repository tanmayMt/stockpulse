const YahooFinance = require('yahoo-finance2').default;

/**
 * Shared Yahoo Finance client.
 * Cloud hosts (e.g. Render) are often rate-limited unless a normal browser UA is sent.
 */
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
