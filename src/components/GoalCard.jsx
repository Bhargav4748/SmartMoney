import { useEffect, useRef, useState } from 'react';
import { describeGoal } from '../calculations/goalProgress.js';
import { categoryById } from '../data/goals.js';
import { formatINR } from '../utils/format.js';
import { formatDate } from '../utils/dates.js';
import { useAppState } from '../hooks/useAppState.jsx';
import { CurrencyInput } from './CurrencyInput.jsx';
import RealityGauge from './RealityGauge.jsx';
import StatusBadge from './StatusBadge.jsx';
import ProjectionChange from './ProjectionChange.jsx';

export default function GoalCard({ goal, compact = false }) {
  const { addContribution, updateGoal, toggleComplete, removeGoal } = useAppState();
  const [amount, setAmount] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const info = describeGoal(goal);
  const category = categoryById(goal.category);
  const ev = info.evaluation;

  const complete = () => {
    if (!goal.completedAt) {
      setCelebrate(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCelebrate(false), 2200);
    }
    toggleComplete(goal.id);
  };

  if (compact) {
    return (
      <div className="stack" style={{ gap: 10 }}>
        <div className="row between">
          <span className="row" style={{ gap: 10 }}>
            <span aria-hidden="true">{category.icon}</span>
            <strong>{goal.name}</strong>
          </span>
          <StatusBadge status={info.status} />
        </div>
        <RealityGauge compact target={goal.targetAmount} existing={info.current} projected={info.completed ? goal.targetAmount : ev.projected} status={info.status} />
        <div className="row between small muted">
          <span>{formatINR(info.current)} of {formatINR(goal.targetAmount)}</span>
          <span>By {formatDate(goal.targetDate)}</span>
        </div>
        <p className="small muted">{info.message}</p>
      </div>
    );
  }

  return (
    <article className={`goal ${info.completed ? 'done' : ''}`}>
      {celebrate && (
        <div className="burst" role="status" aria-label="Goal completed">
          <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
            <circle className="burst-ring" cx="60" cy="60" r="44" fill="none" stroke="var(--green)" strokeWidth="4" pathLength="1" />
            <path className="burst-tick" d="M38 62l16 16 30-34" fill="none" stroke="var(--green)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
          </svg>
          <strong>Goal complete</strong>
        </div>
      )}

      <div className="row between">
        <div className="goal-title">
          <span className="goal-icon" aria-hidden="true">{category.icon}</span>
          <div>
            <h3>{goal.name}</h3>
            <p className="muted small">{category.label}</p>
          </div>
        </div>
        <StatusBadge status={info.status} label={info.completed ? 'Completed' : undefined} />
      </div>

      <div className="goal-meta">
        <div><span className="muted small">Target</span><strong>{formatINR(goal.targetAmount)}</strong></div>
        <div><span className="muted small">Saved so far</span><strong>{formatINR(info.current)}</strong></div>
        <div><span className="muted small">Target date</span><strong>{formatDate(goal.targetDate)}</strong></div>
        <div><span className="muted small">Planned each month</span><strong>{formatINR(goal.plannedMonthly || 0)}</strong></div>
      </div>

      <RealityGauge compact target={goal.targetAmount} existing={info.current} projected={info.completed ? goal.targetAmount : ev.projected} status={info.status} />
      <p>{info.message}</p>

      {!info.completed && (
        <div className="goal-actions">
          <CurrencyInput id={`add-${goal.id}`} label="Add money you saved" value={amount} onChange={setAmount} />
          <button type="button" className="btn btn-primary" disabled={!(amount > 0)} onClick={() => { addContribution(goal.id, amount); setAmount(0); }}>
            Add to goal
          </button>
          <CurrencyInput id={`plan-${goal.id}`} label="Planned each month" value={goal.plannedMonthly || 0} onChange={(v) => updateGoal(goal.id, { plannedMonthly: v })} />
        </div>
      )}

      {!info.completed && (
        <details className="plain">
          <summary>Projection with today’s data</summary>
          <ProjectionChange goal={goal} />
        </details>
      )}

      <div className="row">
        <button type="button" className="btn btn-small" onClick={complete}>
          {goal.completedAt ? 'Reopen goal' : 'Mark as complete'}
        </button>
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={() => (confirmDelete ? removeGoal(goal.id) : setConfirmDelete(true))}
          onBlur={() => setConfirmDelete(false)}
        >
          {confirmDelete ? 'Click again to delete' : 'Delete goal'}
        </button>
      </div>

      {(goal.contributions || []).length > 0 && (
        <details className="plain">
          <summary>Contribution history ({goal.contributions.length})</summary>
          <ul className="history">
            {goal.contributions.map((c) => (
              <li key={c.id}><span className="muted">{formatDate(c.date)}</span><strong>{formatINR(c.amount)}</strong></li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
