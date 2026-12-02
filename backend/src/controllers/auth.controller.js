const authService = require('../services/auth.service');
const { env } = require('../config/env');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

function setAuthCookie(res, token, rememberMe = false) {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  res.cookie('token', token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge,
    path: '/',
  });
}

function clearAuthCookie(res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  // Auto-login after registration
  const { token } = await authService.login({
    email: req.body.email,
    password: req.body.password,
  });
  setAuthCookie(res, token, false);
  return success(res, { user }, null, 201);
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  setAuthCookie(res, token, Boolean(req.body.rememberMe));
  return success(res, { user });
});

const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return success(res, { message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  return success(res, { user: req.user });
});

module.exports = { register, login, logout, me };
