import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { changeTone } from '../utils/format';

export default function StockSparkline({ data = [], changePercent, width = 96, height = 36 }) {
  if (!data.length) {
    return (
      <div className="text-xs" style={{ width, height, color: 'var(--sp-muted)' }}>
        —
      </div>
    );
  }

  const tone = changeTone(changePercent);
  const stroke = tone === 'up' ? 'var(--sp-up)' : tone === 'down' ? 'var(--sp-down)' : 'var(--sp-muted)';

  return (
    <div style={{ width, height }} aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={['dataMin', 'dataMax']} hide />
          <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={1.75} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
