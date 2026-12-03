import { Link, useNavigate } from 'react-router-dom';
import PriceChange from './PriceChange';
import StockSparkline from './StockSparkline';
import WatchlistButton from './WatchlistButton';
import { formatCompact, formatPrice } from '../utils/format';

function TickerCell({ symbol, name, exchange }) {
  const initials = (symbol || '?').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '•';
  return (
    <div className="flex items-center gap-md">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-light-secondary-container font-mono text-mono-sm text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container">
        {initials}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-sm">
          <div className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">{symbol}</div>
          {exchange ? (
            <span className="rounded-sm bg-light-surface-container px-sm py-xs font-mono text-mono-sm text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant">
              {exchange}
            </span>
          ) : null}
        </div>
        <div className="truncate font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {name || '—'}
        </div>
      </div>
    </div>
  );
}

export default function StockTable({
  stocks = [],
  showMarketCap = true,
  showVolume = false,
  showSparkline = true,
  showInspect = true,
  showWatchlist = false,
  showExchange = false,
  emptyLabel = 'No stocks to display',
  onRowSelect,
}) {
  const navigate = useNavigate();

  if (!stocks.length) {
    return (
      <div className="px-xl py-10 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-10 border-b border-light-outline-variant bg-light-surface-container-low dark:border-dark-outline-variant dark:bg-dark-surface-container-high">
          <tr>
            <th
              scope="col"
              className="px-xl py-md font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Symbol &amp; Company
            </th>
            <th
              scope="col"
              className="px-lg py-md text-right font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Last Price
            </th>
            <th
              scope="col"
              className="px-lg py-md text-right font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              24h Change
            </th>
            {showSparkline ? (
              <th
                scope="col"
                className="px-lg py-md font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                7D Trend
              </th>
            ) : null}
            {showMarketCap ? (
              <th
                scope="col"
                className="px-lg py-md text-right font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Market Cap
              </th>
            ) : null}
            {showVolume ? (
              <th
                scope="col"
                className="px-lg py-md text-right font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Volume
              </th>
            ) : null}
            {showWatchlist || showInspect ? (
              <th
                scope="col"
                className="px-xl py-md text-right font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Action
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {stocks.map((s) => {
            const name = s.companyName || s.longName || s.shortName;
            return (
              <tr
                key={s.symbol}
                className="cursor-pointer transition-colors duration-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                onClick={() => {
                  onRowSelect?.(s);
                  if (!onRowSelect) navigate(`/stocks/${encodeURIComponent(s.symbol)}`);
                }}
              >
                <td className="px-xl py-md">
                  <TickerCell
                    symbol={s.symbol}
                    name={name}
                    exchange={showExchange ? s.exchange : null}
                  />
                </td>
                <td className="px-lg py-md text-right font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {formatPrice(s.price, s.currency)}
                </td>
                <td className="px-lg py-md text-right">
                  <PriceChange changePercent={s.changePercent} showChange={false} />
                </td>
                {showSparkline ? (
                  <td className="px-lg py-md">
                    <StockSparkline
                      width={80}
                      height={24}
                      className="h-6 w-20"
                      data={s.sparkline || []}
                      changePercent={s.changePercent}
                    />
                  </td>
                ) : null}
                {showMarketCap ? (
                  <td className="px-lg py-md text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatCompact(s.marketCap)}
                  </td>
                ) : null}
                {showVolume ? (
                  <td className="px-lg py-md text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {formatCompact(s.volume)}
                  </td>
                ) : null}
                {showWatchlist || showInspect ? (
                  <td className="px-xl py-md text-right">
                    <div className="inline-flex items-center justify-end gap-sm">
                      {showWatchlist ? <WatchlistButton symbol={s.symbol} compact /> : null}
                      {showInspect ? (
                        <Link
                          to={`/stocks/${encodeURIComponent(s.symbol)}`}
                          className="rounded border border-light-outline-variant px-md py-xs font-label text-label-lg text-light-primary transition-colors duration-state-change hover:bg-light-secondary-container dark:border-dark-outline-variant dark:text-dark-primary"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Inspect
                        </Link>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
