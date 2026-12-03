/**
 * Axios API client for the StockPulse backend.
 *
 * Libraries: axios
 *
 * Auth strategy:
 * - withCredentials sends HttpOnly `token` cookie when same-site / proxied
 * - Bearer `sp_access_token` in sessionStorage covers blocked third-party cookies
 *
 * CSRF: mutating requests attach `X-CSRF-Token` from `/csrf-token`.
 * On CSRF_INVALID, refresh once and retry the original request.
 */
import axios from 'axios';

/**
 * Prefer same-origin `/api` on Vercel/localhost so auth cookies work via rewrite/proxy.
 * A full onrender.com VITE_API_URL breaks sessions (third-party cookies + CORS).
 */
function resolveApiUrl() {
  const configured = import.meta.env.VITE_API_URL || '/api';
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('.vercel.app') || host === 'localhost' || host === '127.0.0.1') {
      return '/api';
    }
  }
  if (typeof configured === 'string' && configured.includes('onrender.com')) {
    return '/api';
  }
  return configured;
}

const API_URL = resolveApiUrl();
const ACCESS_TOKEN_KEY = 'sp_access_token';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let csrfToken = null;
let csrfPromise = null;
let accessToken = null;

try {
  accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
} catch {
  accessToken = null;
}

export function setAccessToken(token) {
  accessToken = token || null;
  try {
    if (token) sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    else sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // ignore storage failures (private mode, disabled storage)
  }
}

export function clearAccessToken() {
  setAccessToken(null);
}

export function getAccessToken() {
  return accessToken;
}

/** Fetch (or reuse) a signed CSRF token; `force` refreshes after CSRF_INVALID. */
export async function ensureCsrfToken(force = false) {
  if (csrfToken && !force) return csrfToken;
  if (csrfPromise) {
    if (!force) return csrfPromise;
    try {
      await csrfPromise;
    } catch {
      // ignore
    }
  }

  csrfPromise = api
    .get('/csrf-token')
    .then((res) => {
      csrfToken = res.data?.data?.csrfToken || null;
      if (!csrfToken) {
        throw new Error('CSRF token missing from server response');
      }
      return csrfToken;
    })
    .finally(() => {
      csrfPromise = null;
    });

  return csrfPromise;
}

api.interceptors.request.use(async (config) => {
  config.headers = config.headers || {};

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  const method = (config.method || 'get').toLowerCase();
  if (!['get', 'head', 'options'].includes(method)) {
    const token = await ensureCsrfToken();
    config.headers['X-CSRF-Token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const code = error.response?.data?.error?.code;
    // Single automatic retry after rotating CSRF — avoids user-visible 403 flakiness
    if (error.response?.status === 403 && code === 'CSRF_INVALID' && original && !original._retry) {
      original._retry = true;
      csrfToken = null;
      const token = await ensureCsrfToken(true);
      original.headers = original.headers || {};
      original.headers['X-CSRF-Token'] = token;
      if (accessToken) {
        original.headers.Authorization = `Bearer ${accessToken}`;
      }
      return api(original);
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = 'Something went wrong.') {
  return err?.response?.data?.error?.message || err?.message || fallback;
}
