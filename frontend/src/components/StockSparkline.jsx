export default function StockSparkline({
  data = [],
  changePercent,
  width = 80,
  height = 36,
  className = '',
}) {
  const values = (data || [])
    .map((p) => (typeof p === 'number' ? p : p?.v ?? p?.close ?? p?.value))
    .filter((v) => v != null && !Number.isNaN(Number(v)))
    .map(Number);

  if (values.length < 2) {
    return <div className={`shrink-0 ${className}`} style={{ width, height }} aria-hidden="true" />;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padY = 3;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * (width - 4) + 2;
      const y = height - padY - ((v - min) / range) * (height - padY * 2);
      return `${x},${y}`;
    })
    .join(' ');

  const up = changePercent == null ? values[values.length - 1] >= values[0] : Number(changePercent) >= 0;
  const stroke = up ? '#059669' : '#DC2626';

  return (
    <svg
      className={`shrink-0 ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
