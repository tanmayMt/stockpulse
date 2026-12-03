import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import StockTable from '../components/StockTable';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import MsIcon from '../components/MsIcon';

export default function WatchlistPage() {
  const { items, meta, loading } = useWatchlist();
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (s) =>
        s.symbol.toLowerCase().includes(term) ||
        String(s.companyName || '')
          .toLowerCase()
          .includes(term)
    );
  }, [items, q]);

  const summary = useMemo(() => {
    const withChange = items.filter((i) => i.changePercent != null);
    const up = withChange.filter((i) => Number(i.changePercent) > 0).length;
    const down = withChange.filter((i) => Number(i.changePercent) < 0).length;
    return { up, down, flat: Math.max(items.length - up - down, 0) };
  }, [items]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            My Watchlist
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {items.length} saved stock{items.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link to="/explore" className="sp-btn sp-btn-primary">
          Add stocks
        </Link>
      </div>

      <DataDisclaimer stale={meta?.stale} warning={meta?.warning} retrievedAt={meta?.retrievedAt} />

      {items.length ? (
        <div className="grid gap-lg sm:grid-cols-3">
          <SummaryChip label="Advancing" value={summary.up} tone="up" />
          <SummaryChip label="Declining" value={summary.down} tone="down" />
          <SummaryChip label="Unchanged / n/a" value={summary.flat} tone="flat" />
        </div>
      ) : null}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : !items.length ? (
        <EmptyState
          title="Your watchlist is empty"
          description="Browse Explore Stocks and tap the star to save symbols here."
          action={
            <Link to="/explore" className="sp-btn sp-btn-primary mt-sm">
              Explore stocks
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="border-b border-light-outline-variant px-xl py-lg dark:border-dark-outline-variant">
            <div className="relative max-w-[28rem]">
              <MsIcon
                name="search"
                className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search watchlist"
                className="w-full rounded border border-light-outline-variant bg-light-surface py-sm pl-2xl pr-md font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface"
                aria-label="Search watchlist"
              />
            </div>
          </div>
          <StockTable
            stocks={filtered}
            showMarketCap
            showVolume
            showSparkline
            showWatchlist
            showInspect
            showExchange
            emptyLabel="No matching watchlist items"
          />
        </div>
      )}
    </>
  );
}

function SummaryChip({ label, value, tone }) {
  const color =
    tone === 'up'
      ? 'text-on-positive-container dark:text-positive-container'
      : tone === 'down'
        ? 'text-on-negative-container dark:text-negative-container'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  const sign = tone === 'up' ? '▲ Advancing' : tone === 'down' ? '▼ Declining' : '• Unchanged / n/a';
  return (
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-lg py-md dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <p className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </p>
      <p className={`mt-xs font-headline text-headline-md tabular-nums ${color}`}>{value}</p>
      <p className={`mt-xs font-mono text-mono-sm ${color}`}>
        <span className="sr-only">{sign}</span>
        <span aria-hidden="true">{sign}</span>
      </p>
    </div>
  );
}
