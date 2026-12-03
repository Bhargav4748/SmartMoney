import { useState } from 'react';
import { useAppState } from '../hooks/useAppState.jsx';
import { contributionCapacity, monthlySurplus, savingsRate, spendingExceedsIncome } from '../calculations/affordability.js';
import { allocationSummary, describeGoal, insightForGoal } from '../calculations/goalProgress.js';
import { formatINR, formatPercent } from '../utils/format.js';
import { CurrencyInput } from '../components/CurrencyInput.jsx';
import GoalCard from '../components/GoalCard.jsx';
import MarketPulse from '../components/MarketPulse.jsx';
import RefreshReality from '../components/RefreshReality.jsx';
import CountUp from '../components/CountUp.jsx';

function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function ProfileForm({ initial, onSave, onCancel, title, submitLabel }) {
  const [values, setValues] = useState(initial);
  const valid = values.income > 0;
  return (
    <div className="panel stack glow">
      <h2 style={{ fontSize: '1.4rem' }}>{title}</h2>
      <div className="grid-3">
        <CurrencyInput id="p-income" label="Monthly income" value={values.income} onChange={(income) => setValues({ ...values, income })} />
        <CurrencyInput id="p-expenses" label="Monthly expenses" value={values.expenses} onChange={(expenses) => setValues({ ...values, expenses })} />
        <CurrencyInput id="p-savings" label="Current savings" value={values.savings} onChange={(savings) => setValues({ ...values, savings })} />
      </div>
      {!valid && <span className="field-hint">Enter your monthly income to continue.</span>}
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={!valid} onClick={() => onSave(values)}>{submitLabel}</button>
        {onCancel ? (
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        ) : (
          <button type="button" className="btn" onClick={() => setValues({ income: 50000, expenses: 20000, savings: 50000 })}>Fill in example numbers</button>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({ navigate }) {
  const { profile, goals, user, setProfile } = useAppState();
  const [editing, setEditing] = useState(false);
  const hello = user.name ? `${greeting()}, ${user.name}` : greeting();

  if (!profile.set) {
    return (
      <div className="page">
        <header className="page-head">
          <p className="muted">{hello}</p>
          <h1>Let’s understand your money first.</h1>
          <p className="lead">Three numbers are enough to check whether a goal is realistic. They stay on this device.</p>
        </header>
        <ProfileForm title="Your monthly picture" submitLabel="Save my numbers" initial={{ income: profile.income, expenses: profile.expenses, savings: profile.savings }} onSave={setProfile} />
      </div>
    );
  }

  const surplus = monthlySurplus(profile.income, profile.expenses);
  const capacity = contributionCapacity(profile.income, profile.expenses);
  const active = goals.filter((g) => !g.completedAt && !describeGoal(g).completed);
  const allocation = allocationSummary(goals, capacity);
  const nearest = [...active].sort((a, b) => a.targetDate.localeCompare(b.targetDate))[0];
  const insight = nearest ? insightForGoal(nearest) : null;

  return (
    <div className="page">
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <p className="muted" style={{ marginBottom: 10 }}>{hello}</p>
          <h1 id="hero-title">
            {capacity > 0 ? (
              <>You can set aside <span className="num"><CountUp value={capacity} format={formatINR} /></span> a month.</>
            ) : (
              <>Right now nothing is left over each month.</>
            )}
          </h1>
          <p className="lead">
            {spendingExceedsIncome(profile.income, profile.expenses)
              ? `You spend ${formatINR(-surplus)} more than you earn, so goals have no monthly room until that changes.`
              : capacity > 0
                ? `That is ${formatPercent(savingsRate(profile.income, profile.expenses), 0)} of your income. Every goal you plan is measured against this number.`
                : 'Income and expenses are equal. Lower spending or raise income to create room for goals.'}
          </p>
          <div className="row" style={{ marginTop: 24 }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('planner')}>Plan a goal</button>
            <button type="button" className="btn" onClick={() => navigate('calculator')}>Calculate</button>
            <button type="button" className="btn" onClick={() => navigate('explore')}>Explore</button>
          </div>
        </div>

        <dl className="figures" aria-label="Financial snapshot">
          <div><dt>Monthly income</dt><dd>{formatINR(profile.income)}</dd></div>
          <div><dt>Monthly expenses</dt><dd>{formatINR(profile.expenses)}</dd></div>
          <div><dt>Monthly surplus</dt><dd className={surplus > 0 ? 'good' : 'bad'}>{formatINR(surplus)}</dd></div>
          <div><dt>Current savings</dt><dd>{formatINR(profile.savings)}</dd></div>
        </dl>
      </section>

      {editing ? (
        <ProfileForm
          title="Update your numbers"
          submitLabel="Save changes"
          initial={{ income: profile.income, expenses: profile.expenses, savings: profile.savings }}
          onSave={(v) => { setProfile(v); setEditing(false); }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div><button type="button" className="btn btn-small" onClick={() => setEditing(true)}>Edit my numbers</button></div>
      )}

      <section className="section" aria-labelledby="active-title">
        <div className="row between">
          <h2 id="active-title">Active goals</h2>
          {goals.length > 0 && <button type="button" className="btn btn-small" onClick={() => navigate('goals')}>View all goals</button>}
        </div>

        {active.length > 0 && allocation.planned > 0 && (
          <div className={`notice ${allocation.over ? 'warn' : ''}`}>
            {allocation.over
              ? `Your goals plan for ${formatINR(allocation.planned)} a month, which is ${formatINR(allocation.overBy)} more than your ${formatINR(capacity)} surplus. Lower a monthly amount or extend a date.`
              : `Your goals plan for ${formatINR(allocation.planned)} a month. ${formatINR(allocation.left)} of your surplus is still free.`}
          </div>
        )}

        {active.length === 0 ? (
          <div className="empty">
            <h3>No active goals</h3>
            <p className="muted">Pick something you want to pay for and SmartMoney will tell you whether the date is realistic.</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('planner')}>Plan a goal</button>
          </div>
        ) : (
          <div className="grid-2">
            {active.slice(0, 4).map((goal) => (
              <div key={goal.id} className="panel"><GoalCard goal={goal} compact /></div>
            ))}
          </div>
        )}
      </section>

      {insight && (
        <section className="section" aria-labelledby="insight-title">
          <h2 id="insight-title">Smart insight</h2>
          <p className="lead" style={{ color: 'var(--text)' }}>{insight}</p>
        </section>
      )}

      <MarketPulse />
      <RefreshReality />
    </div>
  );
}
