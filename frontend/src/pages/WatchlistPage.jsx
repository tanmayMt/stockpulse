import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import ChangeBadge from '../components/ChangeBadge';
import WatchlistButton from '../components/WatchlistButton';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import { formatPrice } from '../utils/format';

export default function WatchlistPage() {
  const { items, meta, loading } = useWatchlist();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My watchlist</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Stocks you saved permanently to your account
        </p>
      </div>

      <DataDisclaimer stale={meta?.stale} warning={meta?.warning} retrievedAt={meta?.retrievedAt} />

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : !items.length ? (
        <EmptyState
          title="Your watchlist is empty"
          description="Browse Explore Stocks and tap Watch to save symbols here."
          action={
            <Link to="/explore" className="mt-2 text-sm font-medium" style={{ color: 'var(--sp-accent)' }}>
              Explore stocks
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--sp-border)' }}>
          <table className="min-w-full text-left text-sm" style={{ background: 'var(--sp-surface)' }}>
            <thead style={{ color: 'var(--sp-muted)' }}>
              <tr>
                <th className="px-3 py-3 font-medium">Symbol</th>
                <th className="px-3 py-3 font-medium">Company</th>
                <th className="px-3 py-3 font-medium">Price</th>
                <th className="px-3 py-3 font-medium">Change</th>
                <th className="px-3 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.symbol} className="border-t" style={{ borderColor: 'var(--sp-border)' }}>
                  <td className="px-3 py-3 font-medium">
                    <Link to={`/stocks/${encodeURIComponent(s.symbol)}`} className="hover:underline">
                      {s.symbol}
                    </Link>
                  </td>
                  <td className="px-3 py-3">{s.companyName}</td>
                  <td className="px-3 py-3">{formatPrice(s.price, s.currency)}</td>
                  <td className="px-3 py-3">
                    <ChangeBadge change={s.change} changePercent={s.changePercent} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <WatchlistButton symbol={s.symbol} />
                      <Link
                        to={`/stocks/${encodeURIComponent(s.symbol)}`}
                        className="rounded-md border px-2.5 py-1.5 text-xs font-medium"
                        style={{ borderColor: 'var(--sp-border)' }}
                      >
                        Details
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
