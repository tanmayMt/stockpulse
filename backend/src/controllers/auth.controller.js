const authService = require('../services/auth.service');
const { env } = require('../config/env');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

function authCookieOptions(maxAge) {
  const options = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  };
  if (maxAge != null) options.maxAge = maxAge;
  // CHIPS: helps Chrome accept cross-site auth cookies when SameSite=None
  if (env.cookieSameSite === 'none' && env.cookieSecure) {
    options.partitioned = true;
  }
  return options;
}

function setAuthCookie(res, token, rememberMe = false) {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  res.cookie('token', token, authCookieOptions(maxAge));
}

function clearAuthCookie(res) {
  res.clearCookie('token', authCookieOptions());
}

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  const { token } = await authService.login({
    email: req.body.email,
    password: req.body.password,
  });
  setAuthCookie(res, token, false);
  // accessToken supports cross-origin SPAs when third-party cookies are blocked
  return success(res, { user, accessToken: token }, null, 201);
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  setAuthCookie(res, token, Boolean(req.body.rememberMe));
  return success(res, { user, accessToken: token });
});

const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return success(res, { message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  return success(res, { user: req.user });
});

module.exports = { register, login, logout, me };
