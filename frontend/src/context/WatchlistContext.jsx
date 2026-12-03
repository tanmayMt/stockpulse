/**
 * Client-side watchlist cache shared by sidebar badge, explore stars, and detail toggles.
 * Mutations hit the API then refresh so UI stays consistent with the server.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { watchlistService } from '../services/watchlistService';
import { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WatchlistContext = createContext(null);

export function WatchlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await watchlistService.list();
      setItems(res.data.items || []);
      setMeta(res.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load watchlist'));
    } finally {
      setLoading(false);
    }
    // toast is stable enough for push helpers; omit toasts array to avoid refresh loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // O(1) membership checks for WatchlistButton / table stars
  const symbols = useMemo(
    () => new Set(items.map((i) => String(i.symbol || '').toUpperCase())),
    [items]
  );

  const isInWatchlist = useCallback(
    (symbol) => symbols.has(String(symbol || '').toUpperCase()),
    [symbols]
  );

  const add = useCallback(
    async (symbol) => {
      await watchlistService.add(String(symbol).toUpperCase());
      await refresh();
      toast.success(`${symbol} added to watchlist`);
    },
    [refresh, toast]
  );

  const remove = useCallback(
    async (symbol) => {
      await watchlistService.remove(String(symbol).toUpperCase());
      await refresh();
      toast.success(`${symbol} removed from watchlist`);
    },
    [refresh, toast]
  );

  const toggle = useCallback(
    async (symbol) => {
      if (isInWatchlist(symbol)) await remove(symbol);
      else await add(symbol);
    },
    [isInWatchlist, add, remove]
  );

  const value = useMemo(
    () => ({ items, meta, loading, refresh, add, remove, toggle, isInWatchlist }),
    [items, meta, loading, refresh, add, remove, toggle, isInWatchlist]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used within WatchlistProvider');
  return ctx;
}
