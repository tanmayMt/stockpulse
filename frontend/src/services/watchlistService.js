/** Authenticated watchlist CRUD — responses include Yahoo freshness meta when listing. */
import { api } from './api';

export const watchlistService = {
  list: () => api.get('/watchlist').then((r) => r.data),
  add: (symbol) => api.post('/watchlist', { symbol }).then((r) => r.data),
  remove: (symbol) => api.delete(`/watchlist/${encodeURIComponent(symbol)}`).then((r) => r.data),
};
