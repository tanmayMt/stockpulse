/**
 * Historical price chart (Recharts).
 * Range IDs match backend RANGE_CONFIG / history query validation.
 * Candle mode approximates OHLC within each Bar slot (not a full financial charting lib).
 */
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

/** Custom Recharts shape: wick = high–low, body = open–close within the bar geometry. */
function CandleShape(props) {
  const { x, y, width, height, payload } = props;
  if (payload?.open == null || payload?.close == null || payload?.high == null || payload?.low == null) {
    return null;
  }
  const up = payload.close >= payload.open;
  const color = up ? '#059669' : '#DC2626';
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
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <div className="mb-lg flex flex-wrap items-center justify-between gap-md">
        <div>
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Price history
          </h3>
          <p className="mt-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Interactive chart · Yahoo Finance session data
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <div
            className="inline-flex items-center gap-xs rounded border border-light-outline-variant bg-light-surface-container-low p-xs dark:border-dark-outline-variant dark:bg-dark-surface-container-high"
            role="group"
            aria-label="Chart type"
          >
            <button
              type="button"
              className={`rounded-sm px-md py-xs font-mono text-mono-sm ${
                mode === 'line'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
              onClick={() => setMode('line')}
            >
              Line
            </button>
            <button
              type="button"
              disabled={!canCandle}
              className={`rounded-sm px-md py-xs font-mono text-mono-sm disabled:opacity-40 ${
                mode === 'candle'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
              onClick={() => canCandle && setMode('candle')}
            >
              Candle
            </button>
          </div>
          <div
            className="inline-flex flex-wrap items-center gap-xs rounded border border-light-outline-variant bg-light-surface-container-low p-xs dark:border-dark-outline-variant dark:bg-dark-surface-container-high"
            role="group"
            aria-label="Chart range"
          >
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onRangeChange(r.id)}
                className={`rounded-sm px-md py-xs font-mono text-mono-sm ${
                  range === r.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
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
        <p className="py-16 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Historical data is unavailable for this range.
        </p>
      ) : mode === 'candle' && canCandle ? (
        <div className="h-72 w-full rounded border border-light-outline-variant bg-light-surface p-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid stroke="#C4C5D7" strokeOpacity={0.45} strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                }
                minTickGap={32}
                stroke="#434655"
                fontSize={11}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v, currency)}
                width={84}
                stroke="#434655"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid #C4C5D7',
                  borderRadius: 8,
                  fontFamily: 'Source Code Pro, monospace',
                  fontSize: 12,
                }}
                labelFormatter={(v) => formatDateTime(v)}
                formatter={(v, name) => [formatPrice(v, currency), name]}
              />
              <Bar dataKey="high" shape={<CandleShape />} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-72 w-full rounded border border-light-outline-variant bg-light-surface p-md dark:border-dark-outline-variant dark:bg-dark-surface-container-low">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0037B0" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#0037B0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#C4C5D7" strokeOpacity={0.45} strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                }
                minTickGap={32}
                stroke="#434655"
                fontSize={11}
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v, currency)}
                width={84}
                stroke="#434655"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  background: '#FFFFFF',
                  border: '1px solid #C4C5D7',
                  borderRadius: 8,
                  fontFamily: 'Source Code Pro, monospace',
                  fontSize: 12,
                }}
                labelFormatter={(v) => formatDateTime(v)}
                formatter={(v) => [formatPrice(v, currency), 'Close']}
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke="#0037B0"
                fill="url(#priceFill)"
                strokeWidth={2.5}
                isAnimationActive={false}
                dot={false}
                activeDot={{ r: 5, stroke: '#FFFFFF', strokeWidth: 2, fill: '#0037B0' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
