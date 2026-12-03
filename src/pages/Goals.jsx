import { useAppState } from '../hooks/useAppState.jsx';
import { contributionCapacity } from '../calculations/affordability.js';
import { allocationSummary } from '../calculations/goalProgress.js';
import { formatINR } from '../utils/format.js';
import GoalCard from '../components/GoalCard.jsx';

export default function Goals({ navigate }) {
  const { goals, profile } = useAppState();
  const active = goals.filter((g) => !g.completedAt);
  // One list, completed goals last. Keeping a single list lets a card stay mounted while it celebrates.
  const ordered = [...active, ...goals.filter((g) => g.completedAt)];
  const allocation = allocationSummary(goals, contributionCapacity(profile.income, profile.expenses));

  return (
    <div className="page">
      <header className="page-head">
        <h1>My financial goals</h1>
        <p className="lead">Each goal shows where it stands and why, not just a percentage.</p>
      </header>

      {goals.length === 0 ? (
        <div className="empty">
          <h3>Nothing here yet</h3>
          <p className="muted">Plan a goal and save it to start tracking progress.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('planner')}>
            Plan a goal
          </button>
        </div>
      ) : (
        <>
          {profile.set && active.length > 0 && (
            <div className={`notice ${allocation.over ? 'warn' : ''}`}>
              {allocation.over
                ? `Your goals plan for ${formatINR(allocation.planned)} a month, ${formatINR(allocation.overBy)} more than your surplus of ${formatINR(allocation.surplus)}.`
                : `Your goals plan for ${formatINR(allocation.planned)} a month out of a ${formatINR(allocation.surplus)} surplus.`}
            </div>
          )}
          <section className="section" aria-label="Goals">
            <div className="stack">
              {ordered.map((g) => (
                <GoalCard key={g.id} goal={g} />
              ))}
            </div>
            <div>
              <button type="button" className="btn" onClick={() => navigate('planner')}>
                Plan another goal
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
