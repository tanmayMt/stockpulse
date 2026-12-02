const authService = require('../services/auth.service');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  const payload = authService.verifyToken(token);
  const user = await authService.getUserById(payload.sub);
  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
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

module.exports = { authenticate, optionalAuth };
