import { changeTone, formatPercent, formatSignedNumber } from '../utils/format';

export default function PriceChange({ change, changePercent, size = 'sm' }) {
  const tone = changeTone(changePercent ?? change);
  const color =
    tone === 'up' ? 'var(--sp-up)' : tone === 'down' ? 'var(--sp-down)' : 'var(--sp-muted)';
  const label = tone === 'up' ? 'Up' : tone === 'down' ? 'Down' : 'Unchanged';
  const textSize = size === 'lg' ? 'text-base' : 'text-sm';

  return (
    <span className={`inline-flex items-center gap-1.5 tabular ${textSize} font-medium`} style={{ color }}>
      <span className="sr-only">{label}: </span>
      <span aria-hidden="true">{tone === 'up' ? '▲' : tone === 'down' ? '▼' : '•'}</span>
      <span>
        {formatSignedNumber(change)} ({formatPercent(changePercent)})
      </span>
    </span>
  );
}
