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
    // Must stay stable across login/logout. Binding CSRF to the JWT cookie
    // invalidates tokens after auth and breaks Watchlist POST/DELETE.
    getSessionIdentifier: (req) => req.ip || 'anonymous',
    cookieName: env.isProd ? '__Host-psifi.x-csrf-token' : 'psifi.x-csrf-token',
    cookieOptions: {
      sameSite: env.isProd ? 'none' : 'lax',
      secure: env.cookieSecure,
      httpOnly: true,
      path: '/',
    },
    getCsrfTokenFromRequest: (req) => req.headers['x-csrf-token'],
  });

  app.get('/api/csrf-token', (req, res) => {
    // validateOnReuse=false: rotate instead of 403 if an old cookie is stale
    const token = generateToken(req, res, false, false);
    res.json({ success: true, data: { csrfToken: token } });
  });

  // CSRF for state-changing API methods
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    // Health checks never mutate
    if (req.path === '/health') return next();
    return doubleCsrfProtection(req, res, next);
  });

  app.use('/api', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
