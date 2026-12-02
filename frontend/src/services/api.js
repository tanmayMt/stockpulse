import axios from 'axios';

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
  if (csrfPromise && !force) return csrfPromise;

  csrfPromise = api
    .get('/csrf-token')
    .then((res) => {
      csrfToken = res.data?.data?.csrfToken;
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
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 403 && error.response?.data?.error?.code === 'CSRF_INVALID' && !original._retry) {
      original._retry = true;
      await ensureCsrfToken(true);
      original.headers['X-CSRF-Token'] = csrfToken;
      return api(original);
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = 'Something went wrong.') {
  return err?.response?.data?.error?.message || err?.message || fallback;
}
