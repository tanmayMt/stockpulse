import PriceChange from './PriceChange';
import StockSparkline from './StockSparkline';
import { formatDateTime, formatPrice } from '../utils/format';

export default function MarketIndexCard({ index }) {
  return (
    <article className="sp-panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--sp-muted)' }}>
            {index.symbol}
          </p>
          <h2 className="mt-0.5 truncate text-sm font-semibold">{index.name}</h2>
        </div>
        <StockSparkline data={index.sparkline} changePercent={index.changePercent} />
      </div>

      {index.available ? (
        <>
          <p className="mt-3 text-xl font-semibold tabular">{formatPrice(index.price, index.currency || 'USD')}</p>
          <div className="mt-1">
            <PriceChange change={index.change} changePercent={index.changePercent} />
          </div>
          <p className="mt-2 text-[11px]" style={{ color: 'var(--sp-muted)' }}>
            Quote {formatDateTime(index.quoteTimestamp)}
          </p>
        </>
      ) : (
        <p className="mt-3 text-sm" style={{ color: 'var(--sp-muted)' }}>
          Data unavailable
        </p>
      )}
    </article>
  );
}
