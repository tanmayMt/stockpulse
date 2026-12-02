export default function DataDisclaimer({ stale, warning, retrievedAt, quoteTimestamp }) {
  return (
    <div
      className="rounded-lg border px-3 py-2 text-xs leading-relaxed"
      style={{ borderColor: 'var(--sp-border)', color: 'var(--sp-muted)', background: 'var(--sp-surface)' }}
    >
      <p>
        Market data provided by Yahoo Finance. Prices may be delayed or reflect the latest available trading
        session.
      </p>
      {stale ? <p className="mt-1 font-medium" style={{ color: 'var(--sp-down)' }}>Showing stale cached data.</p> : null}
      {warning ? <p className="mt-1">{warning}</p> : null}
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {quoteTimestamp ? <span>Quote time: {new Date(quoteTimestamp).toLocaleString()}</span> : null}
        {retrievedAt ? <span>App retrieved: {new Date(retrievedAt).toLocaleString()}</span> : null}
      </div>
    </div>
  );
}
