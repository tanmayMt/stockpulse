import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateTime, formatPrice } from '../utils/format';

const RANGES = [
  { id: '1d', label: '1D' },
  { id: '1w', label: '1W' },
  { id: '1mo', label: '1M' },
  { id: '3mo', label: '3M' },
  { id: '6mo', label: '6M' },
  { id: '1y', label: '1Y' },
  { id: '5y', label: '5Y' },
];

export default function PriceChart({ points = [], range, onRangeChange, currency = 'USD', loading }) {
  const chartData = points.map((p) => ({
    t: p.timestamp,
    close: p.close,
  }));

  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: 'var(--sp-border)', background: 'var(--sp-surface)' }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Historical price</h3>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Chart range">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRangeChange(r.id)}
              className="rounded-md px-2.5 py-1 text-xs font-medium"
              style={{
                background: range === r.id ? 'var(--sp-accent)' : 'transparent',
                color: range === r.id ? '#fff' : 'var(--sp-muted)',
                border: `1px solid ${range === r.id ? 'var(--sp-accent)' : 'var(--sp-border)'}`,
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="skeleton h-64 w-full" />
      ) : !chartData.length ? (
        <p className="py-16 text-center text-sm" style={{ color: 'var(--sp-muted)' }}>
          Historical data is unavailable for this range.
        </p>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--sp-accent)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--sp-accent)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--sp-border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="t"
                tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                minTickGap={32}
                stroke="var(--sp-muted)"
                fontSize={11}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v, currency)}
                width={80}
                stroke="var(--sp-muted)"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--sp-surface)',
                  border: '1px solid var(--sp-border)',
                  borderRadius: 8,
                }}
                labelFormatter={(v) => formatDateTime(v)}
                formatter={(v) => [formatPrice(v, currency), 'Close']}
              />
              <Area type="monotone" dataKey="close" stroke="var(--sp-accent)" fill="url(#priceFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
