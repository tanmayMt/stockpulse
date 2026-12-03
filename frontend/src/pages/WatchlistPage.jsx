import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import StockTable from '../components/StockTable';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">My watchlist</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
            {items.length} saved stock{items.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link to="/explore" className="sp-btn sp-btn-primary">
          Add stocks
        </Link>
      </div>

      <DataDisclaimer stale={meta?.stale} warning={meta?.warning} retrievedAt={meta?.retrievedAt} />

      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-3">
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
          description="Browse Explore Stocks and tap Watch to save symbols here."
          action={
            <Link to="/explore" className="sp-btn sp-btn-primary mt-2">
              Explore stocks
            </Link>
          }
        />
      ) : (
        <>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search watchlist"
            className="sp-input max-w-md"
            aria-label="Search watchlist"
          />
          <StockTable stocks={filtered} showMarketCap={false} showWatchlist emptyLabel="No matching watchlist items" />
        </>
      )}
    </div>
  );
}

function SummaryChip({ label, value, tone }) {
  const color = tone === 'up' ? 'var(--sp-up)' : tone === 'down' ? 'var(--sp-down)' : 'var(--sp-muted)';
  const sign = tone === 'up' ? '▲ Advancing' : tone === 'down' ? '▼ Declining' : '• Unchanged / n/a';
  return (
    <div className="sp-panel px-4 py-3">
      <p className="text-xs" style={{ color: 'var(--sp-muted)' }}>
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold tabular" style={{ color }}>
        {value}
      </p>
      <p className="mt-1 text-xs font-medium" style={{ color }}>
        <span className="sr-only">{sign}</span>
        <span aria-hidden="true">{sign}</span>
      </p>
    </div>
  );
}
