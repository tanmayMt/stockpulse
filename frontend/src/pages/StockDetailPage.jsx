import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { stockService } from '../services/stockService';
import PriceChange from '../components/PriceChange';
import WatchlistButton from '../components/WatchlistButton';
import StockPriceChart from '../components/StockPriceChart';
import FinancialStat from '../components/FinancialStat';
import DataDisclaimer from '../components/DataDisclaimer';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorState from '../components/ErrorState';
import MarketStatus from '../components/MarketStatus';
import { formatCompact, formatDateTime, formatPrice } from '../utils/format';
import { api, getErrorMessage } from '../services/api';

function initials(symbol = '') {
  return String(symbol).replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '•';
}

export default function StockDetailPage() {
  const { symbol } = useParams();
  const [stock, setStock] = useState(null);
  const [range, setRange] = useState('1mo');
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');
  const [feed, setFeed] = useState({ status: 'checking', retrievedAt: null });

  useEffect(() => {
    let cancelled = false;
    async function ping() {
      try {
        const res = await api.get('/health');
        if (!cancelled) {
          setFeed({
            status: res.data.data.status,
            retrievedAt: res.data.data.lastSuccessfulMarketFetchAt || res.data.data.timestamp,
          });
        }
      } catch {
        if (!cancelled) setFeed({ status: 'unavailable', retrievedAt: null });
      }
    }
    ping();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await stockService.detail(symbol);
        if (!cancelled) setStock(res.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load stock'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [symbol]);

  useEffect(() => {
    let cancelled = false;
    async function loadHistory() {
      setHistoryLoading(true);
      try {
        const res = await stockService.history(symbol, range);
        if (!cancelled) setHistory(res.data);
      } catch {
        if (!cancelled) setHistory({ points: [] });
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }
    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  if (loading) return <LoadingSkeleton rows={10} />;
  if (error) return <ErrorState message={error} />;
  if (!stock) return null;

  const stats = [
    { label: 'Previous close', value: formatPrice(stock.previousClose, stock.currency) },
    { label: 'Open', value: formatPrice(stock.open, stock.currency) },
    { label: 'Day high', value: formatPrice(stock.dayHigh, stock.currency) },
    { label: 'Day low', value: formatPrice(stock.dayLow, stock.currency) },
    { label: '52-week high', value: formatPrice(stock.fiftyTwoWeekHigh, stock.currency) },
    { label: '52-week low', value: formatPrice(stock.fiftyTwoWeekLow, stock.currency) },
    { label: 'Volume', value: formatCompact(stock.volume) },
    { label: 'Market cap', value: formatCompact(stock.marketCap) },
    { label: 'Exchange', value: stock.exchange || '—' },
    { label: 'Currency', value: stock.currency || '—' },
  ];

  return (
    <>
      <nav
        className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        aria-label="Breadcrumb"
      >
        <Link to="/dashboard" className="hover:text-light-primary dark:hover:text-dark-primary">
          Overview
        </Link>
        <span className="mx-sm">/</span>
        <Link to="/explore" className="hover:text-light-primary dark:hover:text-dark-primary">
          Explore
        </Link>
        <span className="mx-sm">/</span>
        <span className="text-light-on-surface dark:text-dark-on-surface">{stock.symbol}</span>
      </nav>

      <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <header className="flex flex-wrap items-start justify-between gap-lg border-b border-light-outline-variant pb-lg dark:border-dark-outline-variant">
          <div className="flex items-center gap-md">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-light-outline-variant bg-light-secondary-container font-mono text-mono-md text-light-on-secondary-container dark:border-dark-outline-variant">
              {initials(stock.symbol)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-sm">
                <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  {stock.companyName || stock.longName || stock.shortName}
                </h1>
                <span className="rounded-sm bg-light-surface-container px-sm py-xs font-mono text-mono-sm text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant">
                  {(stock.exchange || 'EXCH') + ': ' + stock.symbol}
                </span>
              </div>
              <p className="mt-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {[stock.company?.sector, stock.company?.industry].filter(Boolean).join(' • ') ||
                  `${stock.currency || 'USD'} · ${stock.market || 'Equity'}`}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="flex flex-wrap items-baseline gap-sm sm:justify-end">
              <span className="font-display text-display-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatPrice(stock.price, stock.currency)}
              </span>
              <PriceChange change={stock.change} changePercent={stock.changePercent} size="lg" />
            </div>
            <div className="mt-sm flex flex-wrap items-center gap-md sm:justify-end">
              <MarketStatus status={feed.status} retrievedAt={stock.quoteTimestamp || feed.retrievedAt} />
            </div>
            <p className="mt-xs font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Quote {formatDateTime(stock.quoteTimestamp)}
              {stock.marketState ? ` · ${stock.marketState}` : ''}
              {stock.volume != null ? ` · Vol ${formatCompact(stock.volume)}` : ''}
            </p>
          </div>
        </header>

        <div className="mt-lg flex flex-wrap items-center justify-between gap-md">
          <WatchlistButton symbol={stock.symbol} />
        </div>
      </article>

      <DataDisclaimer
        stale={stock.stale || history?.stale}
        warning={stock.warning || history?.warning}
        retrievedAt={stock.retrievedAt}
        quoteTimestamp={stock.quoteTimestamp}
      />

      <div className="grid gap-lg sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <FinancialStat key={s.label} label={s.label} value={s.value} />
        ))}
      </div>

      <StockPriceChart
        points={history?.points || []}
        range={range}
        onRangeChange={setRange}
        currency={stock.currency || 'USD'}
        loading={historyLoading}
      />

      {stock.company?.description ? (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Company overview
          </h2>
          <div className="mt-sm flex flex-wrap gap-lg font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {stock.company.sector ? <span>Sector: {stock.company.sector}</span> : null}
            {stock.company.industry ? <span>Industry: {stock.company.industry}</span> : null}
            {stock.company.country ? <span>Country: {stock.company.country}</span> : null}
            {stock.company.website ? (
              <a
                href={stock.company.website}
                target="_blank"
                rel="noreferrer"
                className="text-light-primary dark:text-dark-primary"
              >
                Website
              </a>
            ) : null}
          </div>
          <p className="mt-md font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {stock.company.description}
          </p>
        </section>
      ) : null}
    </>
  );
}
