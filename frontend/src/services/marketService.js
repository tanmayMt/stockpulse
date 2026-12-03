/** Dashboard market overview and scoped gainers/losers endpoints. */
import { api } from './api';

export const marketService = {
  overview: () => api.get('/market/overview').then((r) => r.data),
  gainers: (limit = 5) => api.get('/market/gainers', { params: { limit } }).then((r) => r.data),
  losers: (limit = 5) => api.get('/market/losers', { params: { limit } }).then((r) => r.data),
};
