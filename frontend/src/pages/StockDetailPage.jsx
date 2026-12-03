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
import { formatCompact, formatDateTime, formatPrice } from '../utils/format';
import { getErrorMessage } from '../services/api';

export default function StockDetailPage() {
  const { symbol } = useParams();
  const [stock, setStock] = useState(null);
  const [range, setRange] = useState('1mo');
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');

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
    <div className="space-y-5">
      <nav className="text-xs" style={{ color: 'var(--sp-muted)' }} aria-label="Breadcrumb">
        <Link to="/explore" className="hover:underline">
          Explore
        </Link>
        <span className="mx-1.5">/</span>
        <span style={{ color: 'var(--sp-text)' }}>{stock.symbol}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm" style={{ color: 'var(--sp-muted)' }}>
            {stock.symbol} · {stock.exchange || '—'} · {stock.currency || '—'}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {stock.companyName || stock.longName || stock.shortName}
          </h1>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <p className="text-3xl font-semibold tabular">{formatPrice(stock.price, stock.currency)}</p>
            <PriceChange change={stock.change} changePercent={stock.changePercent} size="lg" />
          </div>
          <p className="mt-2 text-xs" style={{ color: 'var(--sp-muted)' }}>
            Quote time: {formatDateTime(stock.quoteTimestamp)}
            {stock.marketState ? ` · Market ${stock.marketState}` : ''}
          </p>
        </div>
        <WatchlistButton symbol={stock.symbol} />
      </div>

      <DataDisclaimer
        stale={stock.stale || history?.stale}
        warning={stock.warning || history?.warning}
        retrievedAt={stock.retrievedAt}
        quoteTimestamp={stock.quoteTimestamp}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
        <section className="sp-panel p-4">
          <h2 className="text-sm font-semibold">Company overview</h2>
          <div className="mt-2 flex flex-wrap gap-4 text-xs" style={{ color: 'var(--sp-muted)' }}>
            {stock.company.sector ? <span>Sector: {stock.company.sector}</span> : null}
            {stock.company.industry ? <span>Industry: {stock.company.industry}</span> : null}
            {stock.company.country ? <span>Country: {stock.company.country}</span> : null}
            {stock.company.website ? (
              <a href={stock.company.website} target="_blank" rel="noreferrer" style={{ color: 'var(--sp-accent)' }}>
                Website
              </a>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--sp-muted)' }}>
            {stock.company.description}
          </p>
        </section>
      ) : null}
    </div>
  );
}
