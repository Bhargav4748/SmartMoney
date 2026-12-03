import { formatCompact } from '../utils/format.js';

/**
 * Small dependency-free SVG chart: invested amount vs estimated value.
 * points: [{ month, invested, value }]
 */
export default function LineChart({ points, valueLabel = 'Estimated value', investedLabel = 'Invested' }) {
  if (!points || points.length < 2) return null;
  const W = 600;
  const H = 240;
  const pad = { l: 58, r: 16, t: 14, b: 30 };
  const maxY = Math.max(...points.map((p) => p.value), ...points.map((p) => p.invested), 1);
  const maxX = points[points.length - 1].month || 1;
  const x = (m) => pad.l + (m / maxX) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / maxY) * (H - pad.t - pad.b);

  const line = (key) => points.map((p, i) => `${i ? 'L' : 'M'}${x(p.month).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
  const area = `${line('value')} L${x(maxX)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 0.5, 1].map((t) => t * maxY);
  const xTicks = [0, Math.round(maxX / 2), maxX];
  const label = (m) => (m === 0 ? 'Now' : m < 12 ? `${m}m` : `${Number((m / 12).toFixed(1))}y`);

  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${valueLabel} compared with ${investedLabel}`}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34e27f" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#34e27f" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end">{formatCompact(t)}</text>
          </g>
        ))}
        {xTicks.map((m) => (
          <text key={m} x={x(m)} y={H - 8} textAnchor={m === 0 ? 'start' : m === maxX ? 'end' : 'middle'}>{label(m)}</text>
        ))}
        <path d={area} fill="url(#areaFill)" />
        <path d={line('invested')} fill="none" stroke="#93a49b" strokeWidth="2" strokeDasharray="5 5" />
        <path className="draw" pathLength="1" d={line('value')} fill="none" stroke="#34e27f" strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
      <figcaption className="gauge-legend" style={{ marginTop: 8 }}>
        <span><i style={{ background: 'var(--green)' }} />{valueLabel}</span>
        <span><i style={{ background: 'var(--muted)' }} />{investedLabel}</span>
      </figcaption>
    </figure>
  );
}
