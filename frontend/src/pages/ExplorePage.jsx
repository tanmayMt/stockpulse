import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { stockService } from '../services/stockService';
import ChangeBadge from '../components/ChangeBadge';
import WatchlistButton from '../components/WatchlistButton';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import { formatCompact, formatPrice } from '../utils/format';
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
        <h1 className="text-2xl font-semibold tracking-tight">Explore stocks</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Popular Indian and US equities with live Yahoo Finance quotes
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
          className="min-w-[220px] flex-1 rounded-lg border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
          aria-label="Filter stocks"
        />
        <select
          value={market}
          onChange={(e) => {
            setPage(1);
            setMarket(e.target.value);
          }}
          className="rounded-lg border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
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
          className="rounded-lg border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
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
          <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--sp-border)' }}>
            <table className="min-w-full text-left text-sm" style={{ background: 'var(--sp-surface)' }}>
              <thead style={{ color: 'var(--sp-muted)' }}>
                <tr>
                  <th className="px-3 py-3 font-medium">Company</th>
                  <th className="px-3 py-3 font-medium">Ticker</th>
                  <th className="px-3 py-3 font-medium">Exchange</th>
                  <th className="px-3 py-3 font-medium">Price</th>
                  <th className="px-3 py-3 font-medium">Change</th>
                  <th className="px-3 py-3 font-medium">Market cap</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stocks.map((s) => (
                  <tr key={s.symbol} className="border-t" style={{ borderColor: 'var(--sp-border)' }}>
                    <td className="px-3 py-3">{s.companyName}</td>
                    <td className="px-3 py-3 font-medium">{s.symbol}</td>
                    <td className="px-3 py-3">{s.exchange || '—'}</td>
                    <td className="px-3 py-3">{formatPrice(s.price, s.currency)}</td>
                    <td className="px-3 py-3">
                      <ChangeBadge change={s.change} changePercent={s.changePercent} />
                    </td>
                    <td className="px-3 py-3">{formatCompact(s.marketCap)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <WatchlistButton symbol={s.symbol} />
                        <Link
                          to={`/stocks/${encodeURIComponent(s.symbol)}`}
                          className="rounded-md border px-2.5 py-1.5 text-xs font-medium"
                          style={{ borderColor: 'var(--sp-border)' }}
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-sm">
            <p style={{ color: 'var(--sp-muted)' }}>
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} stocks
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md border px-3 py-1.5 disabled:opacity-40"
                style={{ borderColor: 'var(--sp-border)' }}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border px-3 py-1.5 disabled:opacity-40"
                style={{ borderColor: 'var(--sp-border)' }}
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
