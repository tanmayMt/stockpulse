import { useEffect, useState } from 'react';
import { stockService } from '../services/stockService';
import StockTable from '../components/StockTable';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import MsIcon from '../components/MsIcon';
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
    <>
      <div className="flex flex-wrap items-end justify-between gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Explore Stocks
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Search, filter and compare Indian and US equities
          </p>
        </div>
      </div>

      <DataDisclaimer stale={meta?.stale} warning={meta?.warning} retrievedAt={meta?.retrievedAt} />

      <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex flex-wrap items-center gap-md border-b border-light-outline-variant px-xl py-lg dark:border-dark-outline-variant">
          <div className="relative min-w-[220px] flex-1">
            <MsIcon
              name="search"
              className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Filter by name or ticker"
              className="w-full rounded border border-light-outline-variant bg-light-surface py-sm pl-2xl pr-md font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
              aria-label="Filter stocks"
            />
          </div>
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
            <option value="US">US</option>
            <option value="IN">India</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="sp-input w-auto"
            aria-label="Sort by"
          >
            <option value="name">Name</option>
            <option value="symbol">Symbol</option>
            <option value="price">Price</option>
            <option value="changePercent">Change %</option>
            <option value="marketCap">Market cap</option>
          </select>
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="sp-input w-auto"
            aria-label="Sort order"
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>

        {loading ? (
          <div className="p-xl">
            <LoadingSkeleton rows={8} />
          </div>
        ) : error ? (
          <div className="p-xl">
            <ErrorState message={error} onRetry={load} />
          </div>
        ) : (
          <StockTable stocks={stocks} showMarketCap showSparkline={false} showWatchlist showInspect showExchange />
        )}

        <div className="flex flex-wrap items-center justify-between gap-md border-t border-light-outline-variant px-xl py-lg dark:border-dark-outline-variant">
          <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Page {pagination.page || page} of {pagination.totalPages || 1} · {pagination.total || 0} symbols
          </p>
          <div className="flex gap-sm">
            <button
              type="button"
              className="sp-btn sp-btn-secondary"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="sp-btn sp-btn-secondary"
              disabled={page >= (pagination.totalPages || 1) || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
