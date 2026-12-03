import { Activity } from 'lucide-react';

export default function MarketStatus({ status = 'checking', retrievedAt }) {
  const label =
    status === 'healthy' || status === 'ok'
      ? 'Live feed connected'
      : status === 'checking'
        ? 'Checking market data'
        : 'Market data delayed / unavailable';

  const color =
    status === 'healthy' || status === 'ok'
      ? 'var(--sp-up)'
      : status === 'checking'
        ? 'var(--sp-muted)'
        : 'var(--sp-down)';

  return (
    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--sp-muted)' }}>
      <Activity size={14} style={{ color }} aria-hidden="true" />
      <span>
        <span className="font-medium" style={{ color }}>
          {label}
        </span>
        {retrievedAt ? (
          <span className="ml-1.5">· Updated {new Date(retrievedAt).toLocaleTimeString()}</span>
        ) : null}
      </span>
    </div>
  );
}
