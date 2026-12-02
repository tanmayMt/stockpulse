const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { doubleCsrf } = require('csrf-csrf');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimit');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

function createApp() {
  const app = express();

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
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(apiLimiter);

  const { generateToken, doubleCsrfProtection } = doubleCsrf({
    getSecret: () => env.csrfSecret,
    // Constant on purpose: req.ip changes behind Render/proxies and invalidates tokens.
    // Security comes from the secret + per-request CSRF token/cookie pair.
    getSessionIdentifier: () => 'stockpulse',
    // Avoid __Host- prefix so cookies work with reverse proxies / flexible SameSite.
    cookieName: 'sp.csrf',
    cookieOptions: {
      sameSite: env.cookieSameSite,
      secure: env.cookieSecure,
      httpOnly: true,
      path: '/',
    },
    getCsrfTokenFromRequest: (req) =>
      req.headers['x-csrf-token'] || req.headers['X-CSRF-Token'],
  });

  app.get('/api/csrf-token', (req, res) => {
    // Always issue a usable token; rotate if a stale cookie is present.
    const token = generateToken(req, res, true);
    res.json({ success: true, data: { csrfToken: token } });
  });

  // CSRF for state-changing API methods
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.path === '/health') return next();
    return doubleCsrfProtection(req, res, next);
  });

  app.use('/api', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
