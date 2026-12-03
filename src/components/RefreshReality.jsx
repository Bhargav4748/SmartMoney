import { useRef, useState } from 'react';
import { useAppState } from '../hooks/useAppState.jsx';
import { formatStamp } from '../utils/dates.js';

const STEPS = ['Checking financial data', 'Updating assumptions', 'Recalculating your plans', 'Reality refreshed'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const quick = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function RefreshReality() {
  const { refreshReality, lastRefresh, goals } = useAppState();
  const [phase, setPhase] = useState(-1);
  const [outcome, setOutcome] = useState(null);
  const running = useRef(false);

  const run = async () => {
    if (running.current) return;
    running.current = true;
    setOutcome(null);
    const gap = quick() ? 120 : 620;
    setPhase(0);
    const job = refreshReality();
    await wait(gap);
    setPhase(1);
    await wait(gap);
    setPhase(2);
    const result = await job;
    await wait(gap);
    setPhase(3);
    setOutcome(result);
    running.current = false;
  };

  const busy = phase >= 0 && phase < 3;

  return (
    <section className="section refresh" aria-labelledby="refresh-title">
      <div className="row between">
        <div>
          <h2 id="refresh-title">Refresh reality</h2>
          <p className="section-note">
            Pull the latest data, then recalculate every goal. Old plans keep the assumptions they were created with.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={run} disabled={busy}>
          {busy ? 'Refreshing…' : 'Refresh reality'}
        </button>
      </div>

      {phase >= 0 && (
        <ol className="sequence" aria-live="polite">
          {STEPS.map((label, i) => (
            <li key={label} className={i < phase || (i === 3 && phase === 3) ? 'done' : i === phase ? 'now' : ''}>
              <span className="tick" aria-hidden="true">{i < phase || phase === 3 ? '✓' : ''}</span>
              {label}
              {i < 3 ? '…' : ''}
            </li>
          ))}
        </ol>
      )}

      {outcome && (
        <div className="stack">
          {!outcome.feedConfigured && (
            <div className="notice warn">
              No live data feed is connected, so the assumptions did not change. Your plans were recalculated as of today.
            </div>
          )}
          {outcome.market.error && <div className="notice bad">The data feed failed: {outcome.market.error} Kept your last good data.</div>}
          {outcome.results.length === 0 ? (
            <p className="muted">You have no goals yet. Data is up to date.</p>
          ) : (
            <ul className="results">
              {outcome.results.map((r) => (
                <li key={r.id} className={r.delta < -0.5 ? 'bad' : r.delta > 0.5 ? 'good' : ''}>{r.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {phase < 0 && lastRefresh && <p className="disclaimer">Last refreshed {formatStamp(lastRefresh)}. {goals.length ? '' : 'Add a goal to see how data changes affect it.'}</p>}
    </section>
  );
}
