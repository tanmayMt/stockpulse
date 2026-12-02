const crypto = require('crypto');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function sign(payload) {
  return crypto.createHmac('sha256', env.csrfSecret).update(payload).digest('hex');
}

/**
 * Header-only signed CSRF tokens.
 * Works cross-origin even when browsers block third-party CSRF cookies.
 * Protection model: attacker sites cannot read the token (CORS) and cannot
 * set custom headers on classic form-based CSRF posts.
 */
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
