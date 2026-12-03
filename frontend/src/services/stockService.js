/** Stock explore / detail / history API helpers. Symbols are URI-encoded for tickers like RELIANCE.NS. */
import { api } from './api';

export const stockService = {
  list: (params) => api.get('/stocks', { params }).then((r) => r.data),
  search: (q) => api.get('/stocks/search', { params: { q } }).then((r) => r.data),
  detail: (symbol) => api.get(`/stocks/${encodeURIComponent(symbol)}`).then((r) => r.data),
  history: (symbol, range) =>
    api.get(`/stocks/${encodeURIComponent(symbol)}/history`, { params: { range } }).then((r) => r.data),
};
