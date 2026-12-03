/**
 * Operational (expected) API error — safe to surface `message` to clients.
 * Unexpected throws without `isOperational` are masked as generic 500s in production.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

module.exports = { AppError };
