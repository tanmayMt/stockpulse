import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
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

function CandleShape(props) {
  const { x, y, width, height, payload } = props;
  if (payload?.open == null || payload?.close == null || payload?.high == null || payload?.low == null) {
    return null;
  }
  const up = payload.close >= payload.open;
  const color = up ? 'var(--sp-up)' : 'var(--sp-down)';
  const bodyTop = Math.min(payload.open, payload.close);
  const bodyBottom = Math.max(payload.open, payload.close);
  // Recharts Bar gives y/height for close value domain — approximate with payload ratios via open/close mapping
  // Use simple vertical mark from high-low using available y scale via payload ratio in pixel space is unreliable;
  // draw body using open/close relative to high/low within the bar slot.
  const range = payload.high - payload.low || 1;
  const topPad = ((payload.high - bodyBottom) / range) * (height || 1);
  const bodyH = Math.max(((bodyBottom - bodyTop) / range) * (height || 1), 1);
  const wickX = x + width / 2;

  return (
    <g>
      <line x1={wickX} x2={wickX} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
      <rect x={x + width * 0.25} y={y + topPad} width={width * 0.5} height={bodyH} fill={color} />
    </g>
  );
}

export default function StockPriceChart({
  points = [],
  range,
  onRangeChange,
  currency = 'USD',
  loading,
}) {
  const [mode, setMode] = useState('line');

  const chartData = useMemo(
    () =>
      points.map((p) => ({
        t: p.timestamp,
        close: p.close,
        open: p.open,
        high: p.high,
        low: p.low,
        volume: p.volume,
      })),
    [points]
  );

  const canCandle = chartData.some((p) => p.open != null && p.high != null && p.low != null);

  return (
    <div className="sp-panel p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Price history</h3>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--sp-muted)' }}>
            Interactive chart · Yahoo Finance session data
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1" role="group" aria-label="Chart type">
            <button
              type="button"
              className="sp-btn sp-btn-secondary"
              style={{
                background: mode === 'line' ? 'var(--sp-accent-soft)' : 'transparent',
                borderColor: mode === 'line' ? 'var(--sp-accent)' : 'var(--sp-border)',
                color: mode === 'line' ? 'var(--sp-accent)' : 'var(--sp-muted)',
                padding: '4px 8px',
                fontSize: 12,
              }}
              onClick={() => setMode('line')}
            >
              Line
            </button>
            <button
              type="button"
              className="sp-btn sp-btn-secondary"
              disabled={!canCandle}
              style={{
                background: mode === 'candle' ? 'var(--sp-accent-soft)' : 'transparent',
                borderColor: mode === 'candle' ? 'var(--sp-accent)' : 'var(--sp-border)',
                color: mode === 'candle' ? 'var(--sp-accent)' : 'var(--sp-muted)',
                padding: '4px 8px',
                fontSize: 12,
              }}
              onClick={() => canCandle && setMode('candle')}
            >
              Candle
            </button>
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Chart range">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onRangeChange(r.id)}
                className="sp-btn"
                style={{
                  padding: '4px 8px',
                  fontSize: 12,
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
      </div>

      {loading ? (
        <div className="skeleton h-72 w-full" />
      ) : !chartData.length ? (
        <p className="py-16 text-center text-sm" style={{ color: 'var(--sp-muted)' }}>
          Historical data is unavailable for this range.
        </p>
      ) : mode === 'candle' && canCandle ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid stroke="var(--sp-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                }
                minTickGap={32}
                stroke="var(--sp-muted)"
                fontSize={11}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v, currency)}
                width={84}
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
                formatter={(v, name) => [formatPrice(v, currency), name]}
              />
              <Bar dataKey="high" shape={<CandleShape />} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--sp-accent)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--sp-accent)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--sp-border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                }
                minTickGap={32}
                stroke="var(--sp-muted)"
                fontSize={11}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v, currency)}
                width={84}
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
              <Area
                type="monotone"
                dataKey="close"
                stroke="var(--sp-accent)"
                fill="url(#priceFill)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
