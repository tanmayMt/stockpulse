import { useEffect, useMemo, useState } from 'react';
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
import WatchlistButton from '../components/WatchlistButton';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import MsIcon from '../components/MsIcon';
import { formatCompact, formatDateTime, formatPercent, formatPrice } from '../utils/format';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const TIMEFRAMES = [
  { id: '1d', label: '1D', range: '1d' },
  { id: '1w', label: '1W', range: '1w' },
  { id: '1m', label: '1M', range: '1mo' },
  { id: '3m', label: '3M', range: '3mo' },
  { id: '1y', label: '1Y', range: '1y' },
];

function tickerInitials(symbol = '') {
  return String(symbol).replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '•';
}

export default function DashboardPage() {
  const { items: watchlist, isInWatchlist } = useWatchlist();
  const toast = useToast();
  const [overview, setOverview] = useState(null);
  const [gainers, setGainers] = useState(null);
  const [losers, setLosers] = useState(null);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [spotlightSymbol, setSpotlightSymbol] = useState(null);
  const [spotlightDetail, setSpotlightDetail] = useState(null);
  const [history, setHistory] = useState([]);
  const [tf, setTf] = useState('1d');
  const [chartLoading, setChartLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, g, l, stocks] = await Promise.all([
        marketService.overview(),
        marketService.gainers(10),
        marketService.losers(10),
        stockService.list({ limit: 12, sort: 'name' }),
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

  const tableUniverse = useMemo(() => {
    const map = new Map();
    for (const s of watchlist || []) map.set(String(s.symbol).toUpperCase(), s);
    for (const s of popular || []) {
      const key = String(s.symbol).toUpperCase();
      if (!map.has(key)) map.set(key, s);
    }
    return [...map.values()];
  }, [watchlist, popular]);

  useEffect(() => {
    if (spotlightSymbol) return;
    const preferred =
      watchlist?.[0]?.symbol ||
      popular.find((s) => String(s.symbol).toUpperCase() === 'NVDA')?.symbol ||
      popular[0]?.symbol ||
      null;
    if (preferred) setSpotlightSymbol(preferred);
  }, [watchlist, popular, spotlightSymbol]);

  useEffect(() => {
    if (!spotlightSymbol) return;
    let cancelled = false;
    async function run() {
      setChartLoading(true);
      try {
        const range = TIMEFRAMES.find((t) => t.id === tf)?.range || '5d';
        const [detailRes, histRes] = await Promise.all([
          stockService.detail(spotlightSymbol),
          stockService.history(spotlightSymbol, range),
        ]);
        if (cancelled) return;
        setSpotlightDetail(detailRes.data);
        setHistory(histRes.data?.points || histRes.data?.history || []);
      } catch {
        if (!cancelled) {
          setSpotlightDetail(null);
          setHistory([]);
        }
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [spotlightSymbol, tf]);

  const chartSeries = useMemo(() => {
    return (history || [])
      .map((p) => ({
        t: p.timestamp || p.t || p.date,
        value: p.close ?? p.v ?? p.price,
      }))
      .filter((p) => p.value != null && p.t != null);
  }, [history]);

  const breadth = useMemo(() => {
    const rows = tableUniverse.filter((s) => s.changePercent != null);
    if (!rows.length) return null;
    const adv = rows.filter((s) => Number(s.changePercent) > 0).length;
    const dec = rows.filter((s) => Number(s.changePercent) < 0).length;
    const flat = rows.length - adv - dec;
    const advPct = Math.round((adv / rows.length) * 100);
    const decPct = Math.round((dec / rows.length) * 100);
    return { adv, dec, flat, advPct, decPct, total: rows.length };
  }, [tableUniverse]);

  const sectorRows = useMemo(() => {
    const bySector = new Map();
    for (const s of tableUniverse) {
      const sector = s.sector || spotlightDetail?.company?.sector || null;
      if (!sector || s.changePercent == null) continue;
      const key = sector;
      const arr = bySector.get(key) || [];
      arr.push(Number(s.changePercent));
      bySector.set(key, arr);
    }
    return [...bySector.entries()]
      .map(([name, vals]) => ({
        name,
        changePercent: vals.reduce((a, b) => a + b, 0) / vals.length,
      }))
      .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
      .slice(0, 5);
  }, [tableUniverse, spotlightDetail]);

  const filteredTable = useMemo(() => {
    if (filter === 'gainers') return tableUniverse.filter((s) => Number(s.changePercent) > 0);
    if (filter === 'losers') return tableUniverse.filter((s) => Number(s.changePercent) < 0);
    return tableUniverse;
  }, [tableUniverse, filter]);

  const quote = spotlightDetail || {};
  const company = spotlightDetail?.company || {};

  if (loading) return <LoadingSkeleton rows={12} />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const maxAbsSector = Math.max(...sectorRows.map((s) => Math.abs(s.changePercent)), 0.01);

  return (
    <div className="flex w-full min-w-0 flex-col gap-lg sm:gap-xl">
      <section className="flex flex-wrap items-end justify-between gap-md sm:gap-lg">
        <div className="min-w-0 flex-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Market Overview
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Real-time institutional index telemetry, equity momentum, and personal watchlist tracking.
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-sm sm:w-auto">
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-sm rounded border border-light-outline-variant bg-light-surface-container-lowest px-lg py-sm font-label text-label-lg text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low sm:flex-none dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface"
            onClick={() => {
              const payload = {
                exportedAt: new Date().toISOString(),
                indices: overview?.indices || [],
                watchlist: (watchlist || []).map((s) => ({
                  symbol: s.symbol,
                  price: s.price,
                  changePercent: s.changePercent,
                })),
              };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `stockpulse-brief-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
              toast.success('Market brief exported');
            }}
          >
            <MsIcon name="download" className="text-base" />
            <span>Export brief</span>
          </button>
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-sm rounded bg-light-primary px-lg py-sm font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container sm:flex-none"
            onClick={() =>
              toast.success(
                spotlightSymbol
                  ? `Price alerts for ${spotlightSymbol} are not enabled in this build`
                  : 'Select a symbol to set an alert'
              )
            }
          >
            <MsIcon name="add_alert" className="text-base" />
            <span>Set price alert</span>
          </button>
        </div>
      </section>

      <DataDisclaimer
        stale={overview?.stale}
        warning={overview?.warning}
        retrievedAt={overview?.retrievedAt}
      />

      <section
        aria-label="Major market indices"
        className="grid grid-cols-1 items-stretch gap-md sm:grid-cols-2 sm:gap-lg lg:grid-cols-4"
      >
        {(overview?.indices || []).slice(0, 4).map((idx) => (
          <MarketIndexCard key={idx.symbol} index={idx} />
        ))}
      </section>

      <section className="grid grid-cols-1 items-stretch gap-md sm:gap-lg lg:grid-cols-12">
        <article className="flex h-full min-w-0 flex-col justify-between gap-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg sm:p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container lg:col-span-8">
          <header className="flex flex-wrap items-start justify-between gap-lg border-b border-light-outline-variant pb-lg dark:border-dark-outline-variant">
            <div className="flex items-center gap-md">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-light-outline-variant bg-light-secondary-container font-mono text-mono-md text-light-on-secondary-container dark:border-dark-outline-variant">
                {tickerInitials(spotlightSymbol)}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {quote.companyName || quote.longName || quote.shortName || company.longName || spotlightSymbol || '—'}
                  </h2>
                  <span className="rounded-sm bg-light-surface-container px-sm py-xs font-mono text-mono-sm text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant">
                    {(quote.exchange || company.exchange || 'EXCH') + ': ' + (spotlightSymbol || '—')}
                  </span>
                </div>
                <p className="mt-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {[company.sector, company.industry].filter(Boolean).join(' • ') || 'Equity spotlight'}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="flex items-baseline gap-sm sm:justify-end">
                <span className="font-display text-display-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {formatPrice(quote.price, quote.currency)}
                </span>
                <PriceChange change={quote.change} changePercent={quote.changePercent} />
              </div>
              <div className="mt-xs font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Vol {formatCompact(quote.volume)}
                {quote.quoteTimestamp ? ` • ${formatDateTime(quote.quoteTimestamp)}` : ''}
              </div>
            </div>
          </header>

          <div className="flex flex-wrap items-center justify-between gap-md">
            <div
              className="inline-flex items-center gap-xs rounded border border-light-outline-variant bg-light-surface-container-low p-xs dark:border-dark-outline-variant dark:bg-dark-surface-container-high"
              role="tablist"
              aria-label="Chart timeframe"
            >
              {TIMEFRAMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tf === t.id}
                  className={`rounded-sm px-md py-xs font-mono text-mono-sm ${
                    tf === t.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant'
                  }`}
                  onClick={() => setTf(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-sm">
              {isInWatchlist(spotlightSymbol) || spotlightSymbol ? (
                <WatchlistButton symbol={spotlightSymbol} />
              ) : null}
            </div>
          </div>

          <div className="relative w-full min-w-0 overflow-hidden rounded border border-light-outline-variant bg-light-surface p-sm sm:p-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
            {chartLoading ? (
              <div className="flex h-56 items-center justify-center font-body text-body-sm text-light-on-surface-variant sm:h-64 lg:h-72">
                Loading chart…
              </div>
            ) : chartSeries.length ? (
              <div className="h-56 w-full min-w-0 sm:h-64 lg:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="stitchChartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0037B0" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#0037B0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#C4C5D7" strokeOpacity={0.45} strokeDasharray="4 4" vertical={false} />
                    <XAxis
                      dataKey="t"
                      tickFormatter={(v) =>
                        new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                      }
                      stroke="#434655"
                      fontSize={11}
                      tickLine={false}
                      minTickGap={28}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      stroke="#434655"
                      fontSize={11}
                      width={52}
                      tickFormatter={(v) => Number(v).toFixed(2)}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#FFFFFF',
                        border: '1px solid #C4C5D7',
                        borderRadius: 8,
                        fontFamily: 'Source Code Pro, monospace',
                        fontSize: 12,
                      }}
                      labelFormatter={(v) => formatDateTime(v)}
                      formatter={(v) => [formatPrice(v, quote.currency), 'Price']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#0037B0"
                      fill="url(#stitchChartFill)"
                      strokeWidth={2.5}
                      isAnimationActive={false}
                      dot={false}
                      activeDot={{ r: 5, stroke: '#FFFFFF', strokeWidth: 2, fill: '#0037B0' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="flex h-56 items-center justify-center font-body text-body-sm text-light-on-surface-variant sm:h-64 lg:h-72">
                Chart unavailable for this symbol
              </p>
            )}
          </div>

          <footer className="grid grid-cols-2 gap-md border-t border-light-outline-variant pt-md sm:grid-cols-3 xl:grid-cols-6 dark:border-dark-outline-variant">
            {[
              { label: 'Market Cap', value: formatCompact(quote.marketCap ?? company.marketCap) },
              {
                label: 'Previous Close',
                value: formatPrice(quote.previousClose, quote.currency),
              },
              {
                label: '52W Range',
                value:
                  quote.fiftyTwoWeekLow != null && quote.fiftyTwoWeekHigh != null
                    ? `${formatPrice(quote.fiftyTwoWeekLow, quote.currency)}–${formatPrice(
                        quote.fiftyTwoWeekHigh,
                        quote.currency
                      )}`
                    : '—',
              },
              { label: 'Volume', value: formatCompact(quote.volume) },
              {
                label: 'Day High',
                value: formatPrice(quote.dayHigh, quote.currency),
              },
              {
                label: 'Day Low',
                value: formatPrice(quote.dayLow, quote.currency),
              },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {stat.label}
                </div>
                <div
                  className={`mt-xs font-mono text-mono-md tabular-nums ${
                    stat.positive
                      ? 'text-on-positive-container dark:text-positive-container'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </footer>
        </article>

        <div className="flex min-w-0 flex-col gap-md sm:gap-lg lg:col-span-4">
          <article className="flex flex-col gap-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <header className="flex flex-wrap items-center justify-between gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Market Breadth
              </h3>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tracked universe
              </span>
            </header>
            {breadth ? (
              <>
                <div className="flex flex-col gap-xs">
                  <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
                    <span className="text-on-positive-container dark:text-positive-container">
                      {breadth.advPct}% Adv ({breadth.adv})
                    </span>
                    <span className="text-on-negative-container dark:text-negative-container">
                      {breadth.decPct}% Dec ({breadth.dec})
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-negative-container">
                    <div className="h-full bg-positive" style={{ width: `${breadth.advPct}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-md border-t border-light-outline-variant pt-sm dark:border-dark-outline-variant">
                  <div>
                    <span className="block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Advancers
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-on-positive-container dark:text-positive-container">
                      {breadth.adv}
                    </span>
                  </div>
                  <div>
                    <span className="block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Decliners
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-on-negative-container dark:text-negative-container">
                      {breadth.dec}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <EmptyState title="Breadth unavailable" description="Load equities to compute tracked breadth." />
            )}
          </article>

          <article className="flex flex-1 flex-col justify-between gap-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <header className="flex flex-wrap items-center justify-between gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Sector Performance
              </h3>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                1D DELTA
              </span>
            </header>
            {sectorRows.length ? (
              <div className="flex flex-col gap-md">
                {sectorRows.map((row) => {
                  const up = row.changePercent >= 0;
                  const width = `${Math.max(8, Math.round((Math.abs(row.changePercent) / maxAbsSector) * 100))}%`;
                  return (
                    <div key={row.name} className="flex min-w-0 items-center justify-between gap-md">
                      <span className="min-w-0 flex-1 truncate font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                        {row.name}
                      </span>
                      <div className="flex shrink-0 items-center gap-sm">
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-light-surface-container sm:w-24 dark:bg-dark-surface-container-high">
                          <div
                            className={`h-full rounded-full ${up ? 'bg-positive' : 'bg-negative'}`}
                            style={{ width }}
                          />
                        </div>
                        <span
                          className={`w-14 text-right font-mono text-mono-sm tabular-nums ${
                            up
                              ? 'text-on-positive-container dark:text-positive-container'
                              : 'text-on-negative-container dark:text-negative-container'
                          }`}
                        >
                          {formatPercent(row.changePercent)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-md">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Sector breakdown unavailable from current quote set.
                </p>
                <div className="flex flex-col gap-sm">
                  <p className="font-label text-label-sm uppercase text-light-on-surface-variant">Top gainers</p>
                  {(gainers?.items || []).slice(0, 3).map((s) => (
                    <div key={s.symbol} className="flex items-center justify-between gap-md">
                      <button
                        type="button"
                        className="font-mono text-mono-md text-light-primary dark:text-dark-primary"
                        onClick={() => setSpotlightSymbol(s.symbol)}
                      >
                        {s.symbol}
                      </button>
                      <span className="font-mono text-mono-sm text-on-positive-container">
                        {formatPercent(s.changePercent)}
                      </span>
                    </div>
                  ))}
                  <p className="mt-sm font-label text-label-sm uppercase text-light-on-surface-variant">Top losers</p>
                  {(losers?.items || []).slice(0, 3).map((s) => (
                    <div key={s.symbol} className="flex items-center justify-between gap-md">
                      <button
                        type="button"
                        className="font-mono text-mono-md text-light-primary dark:text-dark-primary"
                        onClick={() => setSpotlightSymbol(s.symbol)}
                      >
                        {s.symbol}
                      </button>
                      <span className="font-mono text-mono-sm text-on-negative-container">
                        {formatPercent(s.changePercent)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>

      <section aria-label="Watchlist and active equities" className="min-w-0">
        <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex flex-wrap items-center justify-between gap-md border-b border-light-outline-variant px-lg py-lg sm:px-xl dark:border-dark-outline-variant">
            <div className="min-w-0">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Active Watchlist &amp; Market Movers
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Select any ticker row to inspect its curve above.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-xs" role="tablist" aria-label="Filter watchlist">
              {[
                { id: 'all', label: `All (${tableUniverse.length})` },
                { id: 'gainers', label: 'Gainers' },
                { id: 'losers', label: 'Losers' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  className={`rounded px-md py-xs font-label text-label-lg ${
                    filter === tab.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low dark:border-dark-outline-variant dark:text-dark-on-surface-variant'
                  }`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <StockTable
            stocks={filteredTable}
            showMarketCap
            showVolume
            showSparkline
            showInspect
            emptyLabel="No equities in this filter"
            onRowSelect={(s) => setSpotlightSymbol(s.symbol)}
          />
        </div>
      </section>
    </div>
  );
}
