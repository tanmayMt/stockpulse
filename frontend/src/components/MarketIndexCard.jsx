import StockSparkline from './StockSparkline';
import { formatPercent, formatPrice, formatSignedNumber } from '../utils/format';

export default function MarketIndexCard({ index }) {
  const up = Number(index.changePercent) >= 0;
  const deltaClass = up
    ? 'text-on-positive-container dark:text-positive-container'
    : 'text-on-negative-container dark:text-negative-container';

  return (
    <article className="flex h-full flex-col justify-between gap-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <header className="flex items-center justify-between gap-sm">
        <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {index.name}
        </span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {index.symbol?.replace('^', '') || index.symbol}
        </span>
      </header>
      <div className="flex items-end justify-between gap-md">
        <div>
          {index.available ? (
            <>
              <div className="font-headline text-headline-lg tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatPrice(index.price, index.currency || 'USD').replace(/^\$/, '').replace(/^[A-Z]{3}\s?/, '')}
              </div>
              <div className="mt-xs flex items-center gap-xs">
                <span className={`font-mono text-mono-sm tabular-nums ${deltaClass}`}>
                  {formatPercent(index.changePercent)}
                </span>
                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ({formatSignedNumber(index.change)})
                </span>
              </div>
            </>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant">Data unavailable</p>
          )}
        </div>
        <StockSparkline
          className="h-9 w-20"
          width={80}
          height={36}
          data={index.sparkline}
          changePercent={index.changePercent}
        />
      </div>
    </article>
  );
}
