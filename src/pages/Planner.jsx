import { useState } from 'react';
import { useAppState } from '../hooks/useAppState.jsx';
import { useRates } from '../hooks/useRates.js';
import { monthlySurplus } from '../calculations/affordability.js';
import { GOAL_CATEGORIES, RISK_LEVELS, categoryById } from '../data/goals.js';
import { addMonths, monthsUntil, toISO } from '../utils/dates.js';
import { formatINR } from '../utils/format.js';
import { CurrencyInput } from '../components/CurrencyInput.jsx';
import PlanResults from '../components/PlanResults.jsx';

const STEPS = ['Your money', 'Your goal', 'Risk comfort', 'Your plan'];

export default function Planner({ navigate }) {
  const { profile, setProfile, addGoal } = useAppState();
  const { rates, live } = useRates();

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => ({
    income: profile.income,
    expenses: profile.expenses,
    existing: profile.savings,
    category: 'vehicle',
    name: 'Vehicle',
    target: 0,
    targetDate: toISO(addMonths(new Date(), 12)),
    risk: 'low',
  }));
  const [touched, setTouched] = useState(false);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const surplus = monthlySurplus(draft.income, draft.expenses);
  const months = monthsUntil(draft.targetDate);

  const errors = {
    income: draft.income > 0 ? '' : 'Enter your monthly income.',
    target: draft.target > 0 ? '' : 'Enter how much you need.',
    date: months > 0 ? '' : 'Pick a date in the future.',
  };

  const next = () => {
    setTouched(true);
    if (step === 0) {
      if (errors.income) return;
      setProfile({ income: draft.income, expenses: draft.expenses, savings: draft.existing });
    }
    if (step === 1 && (errors.target || errors.date)) return;
    setTouched(false);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const tomorrow = toISO(new Date(Date.now() + 86400000));

  return (
    <div className="page">
      <header className="page-head">
        <h1>Goal planner</h1>
        <p className="lead">
          Check whether a goal is realistic before thinking about where to put the money.
        </p>
      </header>

      <ol className="stepper" style={{ listStyle: 'none', padding: 0, margin: 0 }} aria-label="Planner steps">
        {STEPS.map((label, i) => {
          const state = i === step ? 'active' : i < step ? 'done' : '';
          return (
            <li key={label}>
              <button
                type="button"
                className={`step ${state}`}
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => i < step && setStep(i)}
                style={{ font: 'inherit' }}
              >
                <span className="dot">{i < step ? '✓' : i + 1}</span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      {step === 0 && (
        <section className="panel stack" aria-labelledby="s0">
          <h2 id="s0" style={{ fontSize: '1.4rem' }}>Let’s understand your money</h2>
          <div className="grid-3">
            <CurrencyInput id="pl-income" label="Monthly income" value={draft.income} onChange={(income) => set({ income })} error={touched ? errors.income : ''} />
            <CurrencyInput id="pl-expenses" label="Monthly expenses" value={draft.expenses} onChange={(expenses) => set({ expenses })} />
            <CurrencyInput id="pl-savings" label="Current savings" value={draft.existing} onChange={(existing) => set({ existing })} hint="Money you already have that can go toward this goal." />
          </div>
          <p className={surplus > 0 ? 'good' : 'bad'}>
            {draft.income > 0
              ? surplus > 0
                ? `Monthly surplus: ${formatINR(surplus)}`
                : `Your expenses are ${formatINR(-surplus)} above your income, so there is no monthly room yet.`
              : 'Enter your income to see your monthly surplus.'}
          </p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={next}>Continue</button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="panel stack" aria-labelledby="s1">
          <h2 id="s1" style={{ fontSize: '1.4rem' }}>What are you planning for?</h2>
          <div className="segmented" role="group" aria-label="Goal type">
            {GOAL_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={draft.category === c.id}
                onClick={() => {
                  const previous = categoryById(draft.category).label;
                  set({ category: c.id, name: !draft.name || draft.name === previous ? c.label : draft.name });
                }}
              >
                <span aria-hidden="true">{c.icon}</span>
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid-3">
            <label className="field" htmlFor="pl-name">
              <span className="field-label">Goal name</span>
              <span className="input-wrap">
                <input id="pl-name" value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Family car" />
              </span>
            </label>
            <CurrencyInput id="pl-target" label="How much do you need?" value={draft.target} onChange={(target) => set({ target })} error={touched ? errors.target : ''} />
            <label className="field" htmlFor="pl-date">
              <span className="field-label">When do you need it?</span>
              <span className="input-wrap">
                <input id="pl-date" type="date" min={tomorrow} value={draft.targetDate} onChange={(e) => set({ targetDate: e.target.value })} />
              </span>
              {touched && errors.date ? <span className="field-error" role="alert">{errors.date}</span> : <span className="field-hint">{months > 0 ? `${months} monthly contributions until then.` : ''}</span>}
            </label>
          </div>
          <div className="row">
            <button type="button" className="btn" onClick={() => setStep(0)}>Back</button>
            <button type="button" className="btn btn-primary" onClick={next}>Continue</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="panel stack" aria-labelledby="s2">
          <h2 id="s2" style={{ fontSize: '1.4rem' }}>How comfortable are you with investment risk?</h2>
          <div className="choice-list" role="group" aria-label="Risk comfort">
            {RISK_LEVELS.map((r) => (
              <button key={r.id} type="button" className="choice" aria-pressed={draft.risk === r.id} onClick={() => set({ risk: r.id })}>
                <strong>{r.label}</strong>
                <span>{r.hint}</span>
              </button>
            ))}
          </div>
          <p className="muted small">Risk comfort only matters after your goal passes the reality check. A short timeline can still limit which options appear.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => setStep(1)}>Back</button>
            <button type="button" className="btn btn-primary" onClick={next}>Check my goal</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <PlanResults
          key={JSON.stringify(draft)}
          draft={draft}
          rates={rates}
          live={live}
          onEdit={() => setStep(0)}
          onSave={(goal) => {
            addGoal(goal);
            navigate('goals');
          }}
        />
      )}
    </div>
  );
}
