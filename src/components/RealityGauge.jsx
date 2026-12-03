import { formatCompact } from '../utils/format.js';

/**
 * SmartMoney's signature visual: where you stand against the target.
 *  solid deep green = already saved
 *  bright green     = added by monthly savings until the date
 *  hatched          = shortfall
 *  white marker     = target
 */
export default function RealityGauge({ target, existing = 0, projected, status, compact = false }) {
  const safeTarget = Math.max(1, target);
  const proj = Math.max(existing, projected ?? existing);
  const scale = Math.max(safeTarget, proj);
  const pct = (n) => `${Math.max(0, Math.min(100, (n / scale) * 100))}%`;

  const savedNow = Math.min(existing, proj);
  const added = Math.max(0, Math.min(proj, safeTarget) - savedNow);
  const gap = Math.max(0, safeTarget - proj);
  const over = Math.max(0, proj - safeTarget);
  const markerLeft = (safeTarget / scale) * 100;

  return (
    <div className={`gauge ${status === 'close' ? 'close' : ''} ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="gauge-target-label" aria-hidden="true">
          <span className={markerLeft > 82 ? 'right' : ''} style={{ left: `${markerLeft}%` }}>
            Target {formatCompact(safeTarget)}
          </span>
        </div>
      )}
      <div
        className="gauge-track"
        role="img"
        aria-label={`Saved ${formatCompact(existing)}, projected ${formatCompact(proj)} of a ${formatCompact(safeTarget)} target`}
      >
        <div className="gauge-fill">
          <span className="seg seg-existing" style={{ width: pct(savedNow) }} />
          <span className="seg seg-added" style={{ width: pct(added) }} />
          {gap > 0 && <span className="seg seg-gap" style={{ width: pct(gap) }} />}
          {over > 0 && <span className="seg seg-over" style={{ width: pct(over) }} />}
        </div>
        <span className="gauge-marker" style={{ left: `${markerLeft}%` }} />
      </div>
      {!compact && (
        <div className="gauge-legend">
          <span><i style={{ background: 'var(--green-deep)' }} />Saved now {formatCompact(existing)}</span>
          <span><i style={{ background: 'var(--green)' }} />Monthly savings add {formatCompact(Math.max(0, proj - existing))}</span>
          {gap > 0 && (
            <span><i style={{ background: 'color-mix(in srgb, var(--gap-color) 60%, transparent)' }} />Still missing {formatCompact(gap)}</span>
          )}
        </div>
      )}
    </div>
  );
}
