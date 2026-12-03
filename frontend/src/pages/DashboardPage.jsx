import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { marketService } from '../services/marketService';
import { stockService } from '../services/stockService';
import { useWatchlist } from '../context/WatchlistContext';
import MarketIndexCard from '../components/MarketIndexCard';
import StockTable from '../components/StockTable';
import PriceChange from '../components/PriceChange';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { formatDateTime, formatPrice } from '../utils/format';
import { getErrorMessage } from '../services/api';

const CHART_WINDOWS = [
  { id: 'all', label: 'All', take: null },
  { id: '10', label: '10', take: 10 },
  { id: '20', label: '20', take: 20 },
];

export default function DashboardPage() {
  const { items: watchlist } = useWatchlist();
  const [overview, setOverview] = useState(null);
  const [gainers, setGainers] = useState(null);
  const [losers, setLosers] = useState(null);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartWindow, setChartWindow] = useState('all');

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

  const performanceSeries = useMemo(() => {
    const raw =
      overview?.indices?.[0]?.sparkline?.map((p) => ({
        t: p.t,
        value: p.v,
      })) || [];
    const cfg = CHART_WINDOWS.find((w) => w.id === chartWindow) || CHART_WINDOWS[0];
    return cfg.take ? raw.slice(-cfg.take) : raw;
  }, [overview, chartWindow]);

  if (loading) return <LoadingSkeleton rows={10} />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Market overview</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--sp-muted)' }}>
            Latest available index levels and popular equities
          </p>
        </div>
      </div>

      <DataDisclaimer
        stale={overview?.stale}
        warning={overview?.warning}
        retrievedAt={overview?.retrievedAt}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {(overview?.indices || []).map((idx) => (
          <MarketIndexCard key={idx.symbol} index={idx} />
        ))}
      </section>

      <section className="sp-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">
              Market performance · {overview?.indices?.[0]?.name || 'Primary index'}
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--sp-muted)' }}>
              Sparkline window from latest available session history
            </p>
          </div>
          <div className="flex gap-1" role="group" aria-label="Chart duration">
            {CHART_WINDOWS.map((w) => (
              <button
                key={w.id}
                type="button"
                className="sp-btn"
                style={{
                  padding: '4px 8px',
                  fontSize: 12,
                  background: chartWindow === w.id ? 'var(--sp-accent)' : 'transparent',
                  color: chartWindow === w.id ? '#fff' : 'var(--sp-muted)',
                  border: `1px solid ${chartWindow === w.id ? 'var(--sp-accent)' : 'var(--sp-border)'}`,
                }}
                onClick={() => setChartWindow(w.id)}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
        {performanceSeries.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceSeries}>
                <defs>
                  <linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--sp-accent)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--sp-accent)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--sp-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="t"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                  }
                  stroke="var(--sp-muted)"
                  fontSize={11}
                />
                <YAxis domain={['auto', 'auto']} stroke="var(--sp-muted)" fontSize={11} width={70} />
                <Tooltip
                  contentStyle={{ background: 'var(--sp-surface)', border: '1px solid var(--sp-border)' }}
                  labelFormatter={(v) => formatDateTime(v)}
                />
                <Area type="monotone" dataKey="value" stroke="var(--sp-accent)" fill="url(#dashFill)" strokeWidth={2} isAnimationActive={false} />
              </AreaChart>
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
        <div className="sp-panel p-4">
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
                    <div className="tabular">{formatPrice(s.price, s.currency)}</div>
                    <PriceChange change={s.change} changePercent={s.changePercent} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Popular stocks</h2>
          <Link to="/explore" className="text-xs font-medium" style={{ color: 'var(--sp-accent)' }}>
            Explore
          </Link>
        </div>
        <StockTable stocks={popular} showMarketCap showWatchlist={false} />
      </section>
    </div>
  );
}

function MoversCard({ title, scope, items }) {
  return (
    <div className="sp-panel p-4">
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
            <PriceChange change={s.change} changePercent={s.changePercent} />
          </li>
        ))}
      </ul>
    </div>
  );
}
