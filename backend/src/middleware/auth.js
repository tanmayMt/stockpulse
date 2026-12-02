const authService = require('../services/auth.service');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

function extractAccessToken(req) {
  const cookieToken = req.cookies?.token;
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token.trim();
}

const authenticate = asyncHandler(async (req, res, next) => {
  const token = extractAccessToken(req);
  if (!token) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  const payload = authService.verifyToken(token);
  const user = await authService.getUserById(payload.sub);
  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractAccessToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const payload = authService.verifyToken(token);
    req.user = await authService.getUserById(payload.sub);
  } catch {
    req.user = null;
  }
  next();
});

module.exports = { authenticate, optionalAuth, extractAccessToken };
