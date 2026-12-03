/**
 * Express application factory — security middleware stack + API mount.
 *
 * Third-party middleware:
 * - helmet — baseline HTTP security headers
 * - cors — allow FRONTEND_URL with credentials (cookies)
 * - cookie-parser — read HttpOnly auth cookie
 * - express-rate-limit — global API throttle (see rateLimit.js)
 *
 * CSRF: state-changing /api methods require X-CSRF-Token (except health).
 * Auth routes additionally use authLimiter.
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimit');
const { createCsrfToken, csrfProtection } = require('./middleware/csrf');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

function createApp() {
  const app = express();

  // Required on Render / reverse proxies so rate-limit & secure cookies see real client IP/proto
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(apiLimiter);

  // Bootstrap endpoint — SPA fetches a signed CSRF token before mutating requests
  app.get('/api/csrf-token', (req, res) => {
    const csrfToken = createCsrfToken();
    res.json({ success: true, data: { csrfToken } });
  });

  // CSRF for state-changing API methods (header token only — no CSRF cookie)
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.path === '/health') return next();
    return csrfProtection(req, res, next);
  });

  app.use('/api', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
