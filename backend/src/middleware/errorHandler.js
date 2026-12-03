/**
 * Central Express error handler.
 * Maps Zod validation, CSRF failures, and AppError into a consistent JSON envelope.
 * Unexpected errors hide internals in production (`isOperational` / 5xx).
 */
const { ZodError } = require('zod');
const { AppError } = require('../utils/AppError');
const { env } = require('../config/env');

function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-unused-vars
  void next;

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed.',
        code: 'VALIDATION_ERROR',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    });
  }

  if (
    err.code === 'EBADCSRFTOKEN' ||
    err.code === 'CSRF_INVALID' ||
    err.message === 'invalid csrf token' ||
    err.message === 'Invalid CSRF token.'
  ) {
    return res.status(403).json({
      success: false,
      error: { message: 'Invalid CSRF token.', code: 'CSRF_INVALID' },
    });
  }

  const status = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    err.isOperational || status < 500
      ? err.message
      : 'An unexpected server error occurred.';

  if (!err.isOperational || status >= 500) {
    console.error('[Error]', err);
  }

  const body = {
    success: false,
    error: {
      message,
      code,
    },
  };

  if (err.details) body.error.details = err.details;
  if (!env.isProd && status >= 500 && err.stack) {
    body.error.stack = err.stack;
  }

  return res.status(status).json(body);
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { message: `Route ${req.method} ${req.path} not found.`, code: 'NOT_FOUND' },
  });
}

module.exports = { errorHandler, notFoundHandler };
