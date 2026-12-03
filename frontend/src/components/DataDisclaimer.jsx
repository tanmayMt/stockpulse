/**
 * Yahoo Finance data disclosure — delayed quotes / stale-cache warnings.
 * Surfaces quoteTimestamp (exchange time) vs retrievedAt (app fetch time).
 */
export default function DataDisclaimer({ stale, warning, retrievedAt, quoteTimestamp }) {
  return (
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-md py-sm font-body text-body-sm leading-relaxed text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant">
      <p>
        Market data provided by Yahoo Finance. Prices may be delayed or reflect the latest available trading
        session.
      </p>
      {stale ? (
        <p className="mt-xs font-label text-label-lg text-on-negative-container dark:text-negative-container">
          Showing stale cached data.
        </p>
      ) : null}
      {warning ? <p className="mt-xs">{warning}</p> : null}
      <div className="mt-xs flex flex-wrap gap-x-lg gap-y-xs font-mono text-mono-sm">
        {quoteTimestamp ? <span>Quote time: {new Date(quoteTimestamp).toLocaleString()}</span> : null}
        {retrievedAt ? <span>App retrieved: {new Date(retrievedAt).toLocaleString()}</span> : null}
      </div>
    </div>
  );
}
