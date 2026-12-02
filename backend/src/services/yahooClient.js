const YahooFinance = require('yahoo-finance2').default;

// Single shared client – mocked in unit tests via this module.
const yahooFinance = new YahooFinance({
  suppressNotices: ['yahooSurvey'],
});

module.exports = { yahooFinance };
