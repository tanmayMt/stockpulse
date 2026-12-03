/**
 * Double-submit style CSRF via signed header tokens (not cookie-based CSRF).
 *
 * Library: Node crypto (HMAC-SHA256).
 *
 * Why header-only:
 * - Works when browsers block third-party CSRF cookies on cross-site API hosts
 * - Classic form CSRF cannot set custom headers; CORS keeps the token off attacker origins
 *
 * Token format: `<nonce>.<expiresAtMs>.<hmac>`
 * Client sends it as `X-CSRF-Token` on POST/PUT/PATCH/DELETE (see app.js + frontend api.js).
 */
const crypto = require('crypto');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function sign(payload) {
  return crypto.createHmac('sha256', env.csrfSecret).update(payload).digest('hex');
}

function createCsrfToken() {
  const nonce = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const body = `${nonce}.${expiresAt}`;
  return `${body}.${sign(body)}`;
}

function verifyCsrfToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [nonce, expiresAtRaw, signature] = parts;
  if (!nonce || !expiresAtRaw || !signature) return false;

  const body = `${nonce}.${expiresAtRaw}`;
  const expected = sign(body);
  // timingSafeEqual prevents trivial signature timing leaks
  const validSig =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  if (!validSig) return false;

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  return true;
}

function csrfProtection(req, res, next) {
  const headerToken = req.headers['x-csrf-token'];
  const token = Array.isArray(headerToken) ? headerToken[0] : headerToken;
  if (!verifyCsrfToken(token)) {
    return next(new AppError('Invalid CSRF token.', 403, 'CSRF_INVALID'));
  }
  return next();
}

module.exports = {
  createCsrfToken,
  verifyCsrfToken,
  csrfProtection,
};
