import { useEffect, useState } from 'react';
import { stockService } from '../services/stockService';
import StockTable from '../components/StockTable';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { getErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';

export default function ExplorePage() {
  const [stocks, setStocks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 350);
  const [market, setMarket] = useState('');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await stockService.list({
        page,
        limit: 12,
        market: market || undefined,
        sort,
        order,
        q: debouncedQ || undefined,
      });
      setStocks(res.data.stocks || []);
      setPagination(res.data.pagination);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load stocks'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, market, sort, order, debouncedQ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Explore stocks</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Search, filter and compare Indian and US equities
        </p>
      </div>

      <DataDisclaimer stale={meta?.stale} warning={meta?.warning} retrievedAt={meta?.retrievedAt} />

      <div className="flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          placeholder="Filter by name or ticker"
          className="sp-input min-w-[220px] flex-1"
          aria-label="Filter stocks"
        />
        <select
          value={market}
          onChange={(e) => {
            setPage(1);
            setMarket(e.target.value);
          }}
          className="sp-input w-auto"
          aria-label="Market filter"
        >
          <option value="">All markets</option>
          <option value="IN">Indian (NSE)</option>
          <option value="US">United States</option>
        </select>
        <select
          value={`${sort}:${order}`}
          onChange={(e) => {
            const [s, o] = e.target.value.split(':');
            setSort(s);
            setOrder(o);
          }}
          className="sp-input w-auto"
          aria-label="Sort stocks"
        >
          <option value="name:asc">Name A–Z</option>
          <option value="name:desc">Name Z–A</option>
          <option value="price:desc">Price high–low</option>
          <option value="price:asc">Price low–high</option>
          <option value="change:desc">% change high–low</option>
          <option value="change:asc">% change low–high</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={8} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <StockTable stocks={stocks} showMarketCap showWatchlist />
          <div className="flex items-center justify-between text-sm">
            <p style={{ color: 'var(--sp-muted)' }}>
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} stocks
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="sp-btn sp-btn-secondary disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="sp-btn sp-btn-secondary disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
