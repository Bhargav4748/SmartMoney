import { explainProjectionChange } from '../calculations/projectionChange.js';
import { formatINR, formatPercent } from '../utils/format.js';
import { formatStamp } from '../utils/dates.js';
import { useAppState } from '../hooks/useAppState.jsx';
import DataInfo from './DataInfo.jsx';

/** Original projection (assumptions frozen at creation) next to today's, with the reasons for any change. */
export default function ProjectionChange({ goal }) {
  const { market } = useAppState();
  const change = explainProjectionChange(goal, market.rates);

  if (!change) {
    return <p className="small muted">This goal was saved without a tracked investment, so live data does not change it.</p>;
  }
  const moved = Math.abs(change.totalChange) >= 1;
  return (
    <div className="projection">
      <div className="grid-2">
        <div>
          <p className="muted small">Original projection</p>
          <strong className="big" style={{ fontSize: '1.5rem' }}>{formatINR(change.originalValue)}</strong>
          <p className="small muted">
            {change.optionName} at {formatPercent(change.originalRate, 2)}. Assumptions from {formatStamp(change.capturedAt)}.
          </p>
        </div>
        <div>
          <p className="muted small">Current projection<DataInfo item={change.rateInfo} label={`${change.optionName} rate`} /></p>
          <strong className="big" style={{ fontSize: '1.5rem' }}>{formatINR(change.currentValue)}</strong>
          <p className="small muted">
            At {formatPercent(change.currentRate, 2)} with your savings and pace today.
          </p>
        </div>
      </div>
      <p className={moved ? (change.totalChange > 0 ? 'good' : 'bad') : 'muted'} style={{ marginTop: 12, fontWeight: 600 }}>
        {moved
          ? `Projection ${change.totalChange > 0 ? 'rose' : 'fell'} by ${formatINR(Math.abs(change.totalChange))} since your plan was created.`
          : 'Projection is unchanged since your plan was created.'}
      </p>
      {change.shortfall > 0 && <p className="small warn">Still short of the target by {formatINR(change.shortfall)} on this estimate.</p>}
      <details className="plain" style={{ marginTop: 12 }}>
        <summary>Why did my projection change?</summary>
        <ul className="why">
          {change.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
        {moved && (
          <p className="small muted" style={{ marginTop: 8 }}>
            Rate movement accounts for {formatINR(change.rateEffect)}. Your own contributions and the passing of time account for {formatINR(change.otherEffect)}.
          </p>
        )}
      </details>
      <p className="disclaimer" style={{ marginTop: 8 }}>Illustrative. Feasibility is judged on savings alone and does not change with rates.</p>
    </div>
  );
}
