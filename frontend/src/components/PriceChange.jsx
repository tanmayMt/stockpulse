import { changeTone, formatPercent, formatSignedNumber } from '../utils/format';

export default function PriceChange({
  change,
  changePercent,
  size = 'sm',
  mode = 'pill',
  showChange = true,
}) {
  const tone = changeTone(changePercent ?? change);
  const label = tone === 'up' ? 'Up' : tone === 'down' ? 'Down' : 'Unchanged';

  const content =
    showChange && change != null
      ? `${formatSignedNumber(change)} (${formatPercent(changePercent)})`
      : formatPercent(changePercent);

  if (mode === 'inline') {
    const color =
      tone === 'up'
        ? 'text-on-positive-container dark:text-positive-container'
        : tone === 'down'
          ? 'text-on-negative-container dark:text-negative-container'
          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
    return (
      <span className={`inline-flex items-center gap-xs font-mono text-mono-sm tabular-nums ${color}`}>
        <span className="sr-only">{label}: </span>
        {content}
      </span>
    );
  }

  const pill =
    tone === 'up'
      ? 'bg-positive-container text-on-positive-container'
      : tone === 'down'
        ? 'bg-negative-container text-on-negative-container'
        : 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant';

  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full px-sm py-xs font-mono text-mono-sm tabular-nums ${pill} ${
        size === 'lg' ? 'text-mono-md' : ''
      }`}
    >
      <span className="sr-only">{label}: </span>
      <span data-design-text-token="mono-sm">{showChange ? formatPercent(changePercent) : content}</span>
    </span>
  );
}
