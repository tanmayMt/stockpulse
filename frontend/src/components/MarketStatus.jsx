export default function MarketStatus({ status = 'checking', retrievedAt }) {
  const live = status === 'healthy' || status === 'ok';
  const label = live
    ? 'Live feed connected'
    : status === 'checking'
      ? 'Checking market data'
      : 'Market data delayed / unavailable';

  const time =
    retrievedAt != null
      ? new Date(retrievedAt).toLocaleTimeString('en-US', {
          hour12: false,
          timeZoneName: 'short',
        })
      : null;

  return (
    <div className="flex items-center gap-sm">
      <span
        role="status"
        aria-label={label}
        className={`inline-block h-2 w-2 rounded-full ${
          live ? 'bg-on-positive-container' : status === 'checking' ? 'bg-warning' : 'bg-negative'
        }`}
      />
      <span
        className={`font-label text-label-lg ${
          live
            ? 'text-on-positive-container dark:text-positive-container'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
        }`}
      >
        {label}
      </span>
      {time ? (
        <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          · Updated {time}
        </span>
      ) : null}
    </div>
  );
}
