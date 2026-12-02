import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { marketService } from '../services/marketService';
import { stockService } from '../services/stockService';
import { useWatchlist } from '../context/WatchlistContext';
import ChangeBadge from '../components/ChangeBadge';
import Sparkline from '../components/Sparkline';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { formatPrice, formatDateTime } from '../utils/format';
import { getErrorMessage } from '../services/api';

export default function DashboardPage() {
  const { items: watchlist } = useWatchlist();
  const [overview, setOverview] = useState(null);
  const [gainers, setGainers] = useState(null);
  const [losers, setLosers] = useState(null);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, g, l, stocks] = await Promise.all([
        marketService.overview(),
        marketService.gainers(5),
        marketService.losers(5),
        stockService.list({ limit: 6, sort: 'name' }),
      ]);
      setOverview(ov.data);
      setGainers(g.data);
      setLosers(l.data);
      setPopular(stocks.data.stocks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSkeleton rows={10} />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const performanceSeries =
    overview?.indices?.[0]?.sparkline?.map((p) => ({
      t: p.t,
      value: p.v,
      name: overview.indices[0].name,
    })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Market overview</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Latest available index levels and popular equities from Yahoo Finance
        </p>
      </div>

      <DataDisclaimer
        stale={overview?.stale}
        warning={overview?.warning}
        retrievedAt={overview?.retrievedAt}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {(overview?.indices || []).map((idx) => (
          <article
            key={idx.symbol}
            className="rounded-xl border p-4"
            style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs" style={{ color: 'var(--sp-muted)' }}>
                  {idx.symbol}
                </p>
                <h2 className="text-sm font-semibold">{idx.name}</h2>
              </div>
              <Sparkline data={idx.sparkline} changePercent={idx.changePercent} />
            </div>
            {idx.available ? (
              <>
                <p className="mt-3 text-xl font-semibold">{formatPrice(idx.price, idx.currency || 'USD')}</p>
                <ChangeBadge change={idx.change} changePercent={idx.changePercent} />
                <p className="mt-2 text-xs" style={{ color: 'var(--sp-muted)' }}>
                  Quote: {formatDateTime(idx.quoteTimestamp)}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm" style={{ color: 'var(--sp-muted)' }}>
                Data unavailable
              </p>
            )}
          </article>
        ))}
      </section>

      <section
        className="rounded-xl border p-4"
        style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
      >
        <h2 className="mb-3 text-sm font-semibold">
          Market performance · {overview?.indices?.[0]?.name || 'Primary index'}
        </h2>
        {performanceSeries.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceSeries}>
                <CartesianGrid stroke="var(--sp-border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  stroke="var(--sp-muted)"
                  fontSize={11}
                />
                <YAxis domain={['auto', 'auto']} stroke="var(--sp-muted)" fontSize={11} width={70} />
                <Tooltip
                  contentStyle={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}
                  labelFormatter={(v) => formatDateTime(v)}
                />
                <Line type="monotone" dataKey="value" stroke="var(--sp-accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-10 text-sm" style={{ color: 'var(--sp-muted)' }}>
            Performance chart unavailable
          </p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <MoversCard title="Top gainers" scope={gainers?.scope} items={gainers?.items} />
        <MoversCard title="Top losers" scope={losers?.scope} items={losers?.items} />
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">My watchlist</h2>
            <Link to="/watchlist" className="text-xs font-medium" style={{ color: 'var(--sp-accent)' }}>
              View all
            </Link>
          </div>
          {!watchlist.length ? (
            <EmptyState
              title="No saved stocks yet"
              description="Add symbols from Explore or any stock details page."
            />
          ) : (
            <ul className="space-y-2">
              {watchlist.slice(0, 5).map((s) => (
                <li key={s.symbol} className="flex items-center justify-between gap-2 text-sm">
                  <Link to={`/stocks/${encodeURIComponent(s.symbol)}`} className="font-medium hover:underline">
                    {s.symbol}
                  </Link>
                  <div className="text-right">
                    <div>{formatPrice(s.price, s.currency)}</div>
                    <ChangeBadge change={s.change} changePercent={s.changePercent} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section
        className="rounded-xl border p-4"
        style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Popular stocks</h2>
          <Link to="/explore" className="text-xs font-medium" style={{ color: 'var(--sp-accent)' }}>
            Explore
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead style={{ color: 'var(--sp-muted)' }}>
              <tr>
                <th className="px-2 py-2 font-medium">Symbol</th>
                <th className="px-2 py-2 font-medium">Company</th>
                <th className="px-2 py-2 font-medium">Price</th>
                <th className="px-2 py-2 font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {popular.map((s) => (
                <tr key={s.symbol} className="border-t" style={{ borderColor: 'var(--sp-border)' }}>
                  <td className="px-2 py-2">
                    <Link to={`/stocks/${encodeURIComponent(s.symbol)}`} className="font-medium hover:underline">
                      {s.symbol}
                    </Link>
                  </td>
                  <td className="px-2 py-2">{s.companyName}</td>
                  <td className="px-2 py-2">{formatPrice(s.price, s.currency)}</td>
                  <td className="px-2 py-2">
                    <ChangeBadge change={s.change} changePercent={s.changePercent} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function MoversCard({ title, scope, items }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
    >
      <h2 className="text-sm font-semibold">{title}</h2>
      {scope ? (
        <p className="mt-1 text-xs" style={{ color: 'var(--sp-muted)' }}>
          {scope}
        </p>
      ) : null}
      <ul className="mt-3 space-y-2">
        {(items || []).map((s) => (
          <li key={s.symbol} className="flex items-center justify-between gap-2 text-sm">
            <Link to={`/stocks/${encodeURIComponent(s.symbol)}`} className="font-medium hover:underline">
              {s.symbol}
            </Link>
            <ChangeBadge change={s.change} changePercent={s.changePercent} />
          </li>
        ))}
      </ul>
    </div>
  );
}
