/**
 * express-rate-limit policies.
 * authLimiter — brute-force protection on /auth/login|register
 * apiLimiter — global throttle; skips health/CSRF bootstrap so dashboards stay responsive
 */
const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many authentication attempts. Please try again later.',
      code: 'RATE_LIMITED',
    },
  },
});

// Dashboard fires many parallel GETs (and React StrictMode doubles them in dev).
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.isProd ? 300 : 2000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Don't burn budget on health checks / CSRF bootstrap
    const path = req.path || '';
    return path === '/health' || path === '/csrf-token' || path === '/api/health' || path === '/api/csrf-token';
  },
  message: {
    success: false,
    error: {
      message: 'Too many requests. Please slow down.',
      code: 'RATE_LIMITED',
    },
  },
});

module.exports = { authLimiter, apiLimiter };
