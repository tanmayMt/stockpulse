/**
 * Auth HTTP handlers — cookie + Bearer dual delivery for SPA hosting.
 *
 * cookie-parser + express-rate-limit protect login/register (see auth.routes).
 * After register we immediately issue a JWT so the user lands authenticated.
 */
const authService = require('../services/auth.service');
const { env } = require('../config/env');
const { success } = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

function authCookieOptions(maxAge) {
  const options = {
    httpOnly: true, // not readable by document.cookie / XSS
    secure: env.cookieSecure, // HTTPS-only in production
    sameSite: env.cookieSameSite, // lax (proxied) or none (true cross-site)
    path: '/',
  };
  if (maxAge != null) options.maxAge = maxAge;
  // CHIPS Partitioned cookies help Chrome accept cross-site cookies when SameSite=None
  if (env.cookieSameSite === 'none' && env.cookieSecure) {
    options.partitioned = true;
  }
  return options;
}

function setAuthCookie(res, token, rememberMe = false) {
  // rememberMe extends cookie lifetime; JWT exp still comes from JWT_EXPIRES_IN at issue time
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
  // Stateless JWT: clearing the cookie (and client Bearer storage) ends the session
  clearAuthCookie(res);
  return success(res, { message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  return success(res, { user: req.user });
});

module.exports = { register, login, logout, me };
