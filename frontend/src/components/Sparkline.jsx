import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { changeTone } from '../utils/format';

export default function Sparkline({ data = [], changePercent }) {
  if (!data.length) {
    return <div className="h-10 w-24 text-xs" style={{ color: 'var(--sp-muted)' }}>No trend</div>;
  }

  const tone = changeTone(changePercent);
  const stroke = tone === 'up' ? 'var(--sp-up)' : tone === 'down' ? 'var(--sp-down)' : 'var(--sp-muted)';

  return (
    <div className="h-10 w-28">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={['dataMin', 'dataMax']} hide />
          <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
