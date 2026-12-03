import { Link } from 'react-router-dom';
import PriceChange from './PriceChange';
import WatchlistButton from './WatchlistButton';
import StockSparkline from './StockSparkline';
import { formatCompact, formatPrice } from '../utils/format';

function TickerBadge({ symbol, name }) {
  const initials = (symbol || '?').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '•';
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold"
        style={{ background: 'var(--sp-accent-soft)', color: 'var(--sp-accent)' }}
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="min-w-0">
        <Link to={`/stocks/${encodeURIComponent(symbol)}`} className="block truncate text-sm font-semibold hover:underline">
          {symbol}
        </Link>
        <p className="truncate text-xs" style={{ color: 'var(--sp-muted)' }}>
          {name}
        </p>
      </div>
    </div>
  );
}

export default function StockTable({
  stocks = [],
  showMarketCap = true,
  showSparkline = false,
  showWatchlist = true,
  emptyLabel = 'No stocks to display',
}) {
  if (!stocks.length) {
    return (
      <div className="sp-panel px-4 py-8 text-sm" style={{ color: 'var(--sp-muted)' }}>
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="sp-panel overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead
          className="sticky top-0 z-10 text-xs font-medium uppercase tracking-wide"
          style={{ color: 'var(--sp-muted)', background: 'var(--sp-surface)', borderBottom: '1px solid var(--sp-border)' }}
        >
          <tr>
            <th className="px-4 py-3 font-medium">Symbol</th>
            <th className="px-4 py-3 font-medium">Exchange</th>
            <th className="px-4 py-3 text-right font-medium">Price</th>
            <th className="px-4 py-3 text-right font-medium">Change</th>
            {showMarketCap ? <th className="px-4 py-3 text-right font-medium">Market cap</th> : null}
            {showSparkline ? <th className="px-4 py-3 font-medium">Trend</th> : null}
            {showWatchlist ? <th className="px-4 py-3 font-medium">Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {stocks.map((s) => (
            <tr
              key={s.symbol}
              className="border-t transition-colors hover:bg-[var(--sp-surface-2)]"
              style={{ borderColor: 'var(--sp-border)' }}
            >
              <td className="px-4 py-3">
                <TickerBadge symbol={s.symbol} name={s.companyName || s.longName || s.shortName} />
              </td>
              <td className="px-4 py-3 text-xs" style={{ color: 'var(--sp-muted)' }}>
                {s.exchange || '—'}
              </td>
              <td className="px-4 py-3 text-right tabular font-medium">
                {formatPrice(s.price, s.currency)}
              </td>
              <td className="px-4 py-3 text-right">
                <PriceChange change={s.change} changePercent={s.changePercent} />
              </td>
              {showMarketCap ? (
                <td className="px-4 py-3 text-right tabular" style={{ color: 'var(--sp-muted)' }}>
                  {formatCompact(s.marketCap)}
                </td>
              ) : null}
              {showSparkline ? (
                <td className="px-4 py-3">
                  <StockSparkline data={s.sparkline || []} changePercent={s.changePercent} />
                </td>
              ) : null}
              {showWatchlist ? (
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <WatchlistButton symbol={s.symbol} compact />
                    <Link
                      to={`/stocks/${encodeURIComponent(s.symbol)}`}
                      className="sp-btn sp-btn-secondary"
                      style={{ padding: '6px 8px', fontSize: 12 }}
                    >
                      View
                    </Link>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
