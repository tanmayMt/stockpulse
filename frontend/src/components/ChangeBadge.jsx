import { changeTone, formatPercent, formatSignedNumber } from '../utils/format';

export default function ChangeBadge({ change, changePercent, currency }) {
  const tone = changeTone(changePercent ?? change);
  const color =
    tone === 'up' ? 'var(--sp-up)' : tone === 'down' ? 'var(--sp-down)' : 'var(--sp-muted)';
  const label = tone === 'up' ? 'Up' : tone === 'down' ? 'Down' : 'Unchanged';

  return (
    <span className="inline-flex flex-col items-end gap-0.5 text-sm" style={{ color }}>
      <span className="font-medium">
        <span className="sr-only">{label}: </span>
        {formatSignedNumber(change)} ({formatPercent(changePercent)})
      </span>
      {currency ? <span className="text-xs opacity-70">{currency}</span> : null}
    </span>
  );
}
