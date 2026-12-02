import axios from 'axios';

// Prefer same-origin `/api` (Vite proxy locally, Vercel rewrite in production)
// so auth/CSRF cookies stay first-party.
const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let csrfToken = null;
let csrfPromise = null;

export async function ensureCsrfToken(force = false) {
  if (csrfToken && !force) return csrfToken;
  if (csrfPromise) {
    if (!force) return csrfPromise;
    // Wait for in-flight fetch, then force a fresh one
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
  const method = (config.method || 'get').toLowerCase();
  if (!['get', 'head', 'options'].includes(method)) {
    const token = await ensureCsrfToken();
    config.headers = config.headers || {};
    config.headers['X-CSRF-Token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const code = error.response?.data?.error?.code;
    if (error.response?.status === 403 && code === 'CSRF_INVALID' && original && !original._retry) {
      original._retry = true;
      csrfToken = null;
      const token = await ensureCsrfToken(true);
      original.headers = original.headers || {};
      original.headers['X-CSRF-Token'] = token;
      return api(original);
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = 'Something went wrong.') {
  return err?.response?.data?.error?.message || err?.message || fallback;
}
