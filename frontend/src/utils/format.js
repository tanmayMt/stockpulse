/** Display helpers for prices, percents, and market timestamps (Intl-based). */

export function formatPrice(value, currency = 'USD') {
  if (value == null || Number.isNaN(Number(value))) return '—';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 2,
    }).format(Number(value));
  } catch {
    return `${Number(value).toFixed(2)} ${currency || ''}`.trim();
  }
}

export function formatPercent(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

export function formatChange(value, currency = 'USD') {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${formatPrice(Math.abs(n), currency).replace(/^([^0-9-]*)/, `$1${n < 0 ? '-' : ''}`)}`.replace(
    '--',
    '-'
  );
}

export function formatSignedNumber(value, digits = 2) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(digits)}`;
}

export function formatCompact(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

/** Maps numeric change → UI tone token used by PriceChange / ChangeBadge. */
export function changeTone(value) {
  if (value == null || Number.isNaN(Number(value)) || Number(value) === 0) return 'flat';
  return Number(value) > 0 ? 'up' : 'down';
}
