import { useMemo, useState } from 'react';
import { closeTheGap, compareScenarios, simulateScenario, STATUS } from '../calculations/goalPlanner.js';
import { buildPaths, investmentGate, matchInvestments, planMonthly } from '../calculations/investmentMatcher.js';
import { projectInvestment } from '../calculations/investmentCalculator.js';
import { formatCompact, formatINR, formatMonths } from '../utils/format.js';
import { addMonths, formatMonthYear, monthsUntil, parseISO, toISO, formatDate } from '../utils/dates.js';
import { CurrencyInput } from './CurrencyInput.jsx';
import Slider from './Slider.jsx';
import RealityGauge from './RealityGauge.jsx';
import StatusBadge from './StatusBadge.jsx';
import InvestmentCard from './InvestmentCard.jsx';
import PathsTable from './PathsTable.jsx';
import CountUp from './CountUp.jsx';

const ZERO = { extraSaving: 0, expenseReduction: 0, incomeIncrease: 0, extendMonths: 0 };

export default function PlanResults({ draft, rates, onSave, onEdit }) {
  const { income, expenses, existing, target, targetDate, risk } = draft;
  const baseMonths = monthsUntil(targetDate);
  const [sim, setSim] = useState(ZERO);
  const [plannedOverride, setPlannedOverride] = useState(null);
  const [name, setName] = useState(draft.name);

  const base = useMemo(
    () => ({ income, expenses, existing, target, months: baseMonths }),
    [income, expenses, existing, target, baseMonths],
  );
  const baseline = useMemo(() => simulateScenario(base), [base]);
  const adjusted = useMemo(() => simulateScenario({ ...base, ...sim }), [base, sim]);
  const gaps = useMemo(() => closeTheGap(baseline.evaluation, { income, expenses }), [baseline, income, expenses]);

  const ev = adjusted.evaluation;
  const baseEv = baseline.evaluation;
  const changed = Object.values(sim).some((v) => v !== 0);

  const gate = investmentGate(ev);
  const monthly = planMonthly(ev);
  // Eligible options are always computed (they feed the paths table); cards only show once the goal is realistic.
  const pathMatches = useMemo(
    () =>
      ev.status === STATUS.ACHIEVED
        ? null
        : matchInvestments({ riskComfort: risk, months: adjusted.months, existing, monthly, target, rates }),
    [ev.status, risk, adjusted.months, existing, monthly, target, rates],
  );
  const matched = gate.show ? pathMatches : null;
  const paths = useMemo(
    () => (pathMatches ? buildPaths({ existing, monthly, months: adjusted.months, target, matches: pathMatches.matches }) : null),
    [pathMatches, existing, monthly, adjusted.months, target],
  );
  const [refId, setRefId] = useState(null);
  const options = pathMatches?.matches || [];
  const chosenRef = options.find((o) => o.id === refId) || options[0] || null;

  const comparison = useMemo(
    () =>
      compareScenarios(base, {
        expenseCut: Math.min(expenses, 5000),
        incomeRise: 10000,
        mix: sim,
      }),
    [base, expenses, sim],
  );

  const defaultPlanned = ev.status === STATUS.ON_TRACK ? Math.ceil(ev.required / 100) * 100 : Math.floor(ev.capacity);
  const planned = plannedOverride ?? defaultPlanned;
  const saveDate = toISO(addMonths(parseISO(targetDate), sim.extendMonths));

  const gapNeeded = Number.isFinite(baseEv.extraMonthly) ? Math.ceil(baseEv.extraMonthly) : 0;
  const sliderMaxSaving = Math.max(10000, Math.ceil((Math.max(gapNeeded, baseline.capacity) * 1.25) / 1000) * 1000);

  return (
    <div className="stack" style={{ gap: 44 }}>
      {/* 1. Verdict */}
      <section className="panel glow stack" aria-labelledby="verdict-title">
        <div className="row between">
          <StatusBadge status={baseEv.status} />
          <button type="button" className="btn btn-small" onClick={onEdit}>
            Edit my answers
          </button>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <h2 id="verdict-title" style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.3rem)' }}>{baseEv.headline}</h2>
          <p className="lead">{baseEv.detail}</p>
        </div>
        <RealityGauge target={target} existing={existing} projected={baseEv.projected} status={baseEv.status} />
        <div className="result-numbers">
          <div>
            <span className="muted small">You can save each month</span>
            <span className="big"><CountUp value={baseEv.capacity} format={formatINR} /></span>
          </div>
          <div>
            <span className="muted small">This goal needs each month</span>
            <span className="big">{baseEv.status === STATUS.ACHIEVED ? '₹0' : formatINR(Math.ceil(baseEv.required))}</span>
          </div>
          <div>
            <span className="muted small">
              {baseEv.projected >= target ? 'Cushion beyond target' : 'Shortfall by the date'}
            </span>
            <span className={`big ${baseEv.projected >= target ? 'good' : baseEv.status === STATUS.CLOSE ? 'warn' : 'bad'}`}>
              {formatINR(Math.abs(baseEv.projected - target))}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Transparent maths */}
      <section className="section" aria-labelledby="maths-title">
        <h2 id="maths-title">How we worked this out</h2>
        <p className="section-note">
          Feasibility uses your savings alone. Investment returns are shown later as a separate what-if and never change this verdict.
        </p>
        <div className="formula">
          <p>
            <span>Monthly surplus =</span> {formatINR(income)} income − {formatINR(expenses)} expenses ={' '}
            <strong>{formatINR(income - expenses)}</strong>
          </p>
          <p>
            <span>By {formatDate(targetDate)} =</span> {formatINR(existing)} saved + {formatINR(baseEv.capacity)} × {baseMonths} months ={' '}
            <strong>{formatINR(baseEv.projected)}</strong>
          </p>
          <p>
            <span>Needed each month =</span> ({formatINR(target)} target − {formatINR(existing)} saved) ÷ {baseMonths} months ={' '}
            <strong>{baseEv.status === STATUS.ACHIEVED ? '₹0' : formatINR(Math.ceil(baseEv.required))}</strong>
          </p>
        </div>
      </section>

      {/* 3. What would make this achievable */}
      {gaps && (
        <section className="section" aria-labelledby="gap-title">
          <h2 id="gap-title">What would make this achievable?</h2>
          <p className="section-note">
            Each option below closes the gap on its own. Pick one, or mix them in the what-if planner underneath.
          </p>
          <div className="levers">
            <div className="lever">
              <h3>Save more each month</h3>
              <span className="lever-value">+{formatINR(Math.ceil(gaps.increaseSaving.extraMonthly))}</span>
              <p className="muted">
                Set aside {formatINR(Math.ceil(gaps.increaseSaving.requiredMonthly))} a month instead of {formatINR(baseEv.capacity)}. The
                extra has to come from spending less or earning more.
              </p>
              <button type="button" className="btn btn-small" onClick={() => setSim({ ...ZERO, extraSaving: Math.ceil(gaps.increaseSaving.extraMonthly) })}>
                Try this
              </button>
            </div>
            <div className="lever">
              <h3>Reduce expenses</h3>
              <span className="lever-value">−{formatINR(Math.ceil(gaps.reduceExpenses.reduceBy))}</span>
              <p className="muted">
                {gaps.reduceExpenses.possible
                  ? `Expenses would fall from ${formatINR(expenses)} to ${formatINR(Math.floor(gaps.reduceExpenses.newExpenses))} a month.`
                  : 'Cutting expenses alone cannot close this gap. The extra needed is more than all your monthly spending.'}
              </p>
              {gaps.reduceExpenses.possible && (
                <button type="button" className="btn btn-small" onClick={() => setSim({ ...ZERO, expenseReduction: Math.ceil(gaps.reduceExpenses.reduceBy) })}>
                  Try this
                </button>
              )}
            </div>
            <div className="lever">
              <h3>Increase income</h3>
              <span className="lever-value">+{formatINR(Math.ceil(gaps.increaseIncome.increaseBy))}</span>
              <p className="muted">Income would need to reach {formatINR(Math.ceil(gaps.increaseIncome.newIncome))} a month.</p>
              <button type="button" className="btn btn-small" onClick={() => setSim({ ...ZERO, incomeIncrease: Math.ceil(gaps.increaseIncome.increaseBy) })}>
                Try this
              </button>
            </div>
            <div className="lever">
              <h3>Extend the timeline</h3>
              <span className="lever-value">{formatMonths(gaps.extendTimeline.monthsNeeded)}</span>
              <p className="muted">
                {gaps.extendTimeline.possible
                  ? `At ${formatINR(baseEv.capacity)} a month you would reach ${formatCompact(target)} around ${formatMonthYear(gaps.extendTimeline.newDate)}, ${formatMonths(gaps.extendTimeline.extraMonths)} after your chosen date.`
                  : baseEv.noCapacity
                    ? 'With no monthly surplus, extending the date does not help yet.'
                    : 'At this savings pace the target would take more than 50 years, so a later date alone is not a real fix.'}
              </p>
              {gaps.extendTimeline.possible && (
                <button type="button" className="btn btn-small" onClick={() => setSim({ ...ZERO, extendMonths: gaps.extendTimeline.extraMonths })}>
                  Try this
                </button>
              )}
            </div>
            {Number.isFinite(gaps.combined.monthsNeeded) && (
              <div className="lever">
                <h3>A middle path</h3>
                <span className="lever-value">
                  +{formatINR(gaps.combined.extraMonthly)}
                  {gaps.combined.monthsNeeded > baseMonths ? ` and ${formatMonths(gaps.combined.monthsNeeded - baseMonths)}` : ''}
                </span>
                <p className="muted">
                  Save {formatINR(gaps.combined.extraMonthly)} more a month and finish around {formatMonthYear(gaps.combined.newDate)}.
                </p>
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() =>
                    setSim({ ...ZERO, extraSaving: gaps.combined.extraMonthly, extendMonths: Math.max(0, gaps.combined.monthsNeeded - baseMonths) })
                  }
                >
                  Try this
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. What-if planner */}
      <section className="section" aria-labelledby="sim-title">
        <div className="row between">
          <h2 id="sim-title">Try your own what-ifs</h2>
          {changed && (
            <button type="button" className="btn btn-small" onClick={() => setSim(ZERO)}>
              Reset changes
            </button>
          )}
        </div>
        <div className="grid-2">
          <div className="stack" style={{ gap: 22 }}>
            <Slider
              id="sim-expense"
              label="Spend less each month"
              value={sim.expenseReduction}
              max={Math.max(500, Math.ceil(expenses / 500) * 500)}
              step={500}
              format={formatINR}
              onChange={(v) => setSim({ ...sim, expenseReduction: v })}
              note={`Current expenses ${formatINR(expenses)}`}
            />
            <Slider
              id="sim-income"
              label="Earn more each month"
              value={sim.incomeIncrease}
              max={Math.max(20000, Math.ceil(income / 1000) * 1000)}
              step={1000}
              format={formatINR}
              onChange={(v) => setSim({ ...sim, incomeIncrease: v })}
              note={`Current income ${formatINR(income)}`}
            />
            <Slider
              id="sim-saving"
              label="Extra saving on top"
              value={sim.extraSaving}
              max={sliderMaxSaving}
              step={500}
              format={formatINR}
              onChange={(v) => setSim({ ...sim, extraSaving: v })}
              note="Anything beyond your surplus means changing spending or income in real life."
            />
            <Slider
              id="sim-extend"
              label="Move the date later by"
              value={sim.extendMonths}
              max={120}
              step={1}
              format={(v) => (v ? formatMonths(v) : 'No change')}
              onChange={(v) => setSim({ ...sim, extendMonths: v })}
            />
          </div>
          <div className="panel stack">
            <div className="row between">
              <span className="muted">{changed ? 'With your changes' : 'Current plan'}</span>
              <StatusBadge status={ev.status} />
            </div>
            <RealityGauge target={target} existing={existing} projected={ev.projected} status={ev.status} compact />
            <dl className="figures">
              <div>
                <dt>Monthly capacity</dt>
                <dd>{formatINR(adjusted.capacity)}</dd>
              </div>
              <div>
                <dt>Needed each month</dt>
                <dd>{ev.status === STATUS.ACHIEVED ? '₹0' : formatINR(Math.ceil(ev.required))}</dd>
              </div>
              <div>
                <dt>Reach {formatCompact(target)}</dt>
                <dd>{Number.isFinite(ev.monthsNeeded) ? `${formatMonths(ev.monthsNeeded)} from now` : 'Not at this pace'}</dd>
              </div>
              <div>
                <dt>Estimated date</dt>
                <dd>{adjusted.reachDate ? formatMonthYear(adjusted.reachDate) : '—'}</dd>
              </div>
            </dl>
            <p className="small muted">{ev.headline}</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Scenario</th>
                {comparison.map((c) => (
                  <th key={c.id} scope="col">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Monthly capacity</th>
                {comparison.map((c) => (
                  <td key={c.id}>{formatINR(c.result.capacity)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Time to reach the target</th>
                {comparison.map((c) => (
                  <td key={c.id}>{Number.isFinite(c.result.evaluation.monthsNeeded) ? formatMonths(c.result.evaluation.monthsNeeded) : 'Not reachable'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Estimated date</th>
                {comparison.map((c) => (
                  <td key={c.id}>{c.result.reachDate ? formatMonthYear(c.result.reachDate) : '—'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Compared with current</th>
                {comparison.map((c, i) => (
                  <td key={c.id} className={c.monthsSaved > 0 || (c.monthsSaved === null && Number.isFinite(c.result.evaluation.monthsNeeded)) ? 'best' : ''}>
                    {i === 0 ? '—' : compareLabel(c, comparison[0])}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Verdict on your date</th>
                {comparison.map((c) => (
                  <td key={c.id}><StatusBadge status={c.result.evaluation.status} /></td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4b. Compare paths */}
      {paths && (
        <section className="section" aria-labelledby="paths-title">
          <h2 id="paths-title">Compare your possible paths</h2>
          <p className="section-note">
            The same {formatINR(monthly)} a month, saved {paths.rows.length} different ways. This reflects any what-ifs above. Only options that fit your risk comfort and timeline appear.
          </p>
          <PathsTable paths={paths} target={target} />
        </section>
      )}

      {/* 5. Investments */}
      <section className="section" aria-labelledby="inv-title">
        <h2 id="inv-title">Options that match your criteria</h2>
        {!gate.show && <div className="notice">{gate.message}</div>}
        {gate.show && matched && (
          <>
            <p className="section-note">
              These options match the risk comfort and timeline you entered. SmartMoney does not tell you what to buy. The decision stays with you.
            </p>
            {gate.message && <div className="notice warn">{gate.message}</div>}
            {matched.cappedByTimeline && (
              <div className="notice">
                You chose {risk} risk, but a {formatMonths(adjusted.months)} timeline is short. Options are limited to {matched.effective}-risk choices that can be
                sold without waiting out a market dip.
              </div>
            )}
            <div className="option-list">
              {matched.matches.map((option) => (
                <InvestmentCard key={option.id} option={option} monthly={monthly} matched />
              ))}
            </div>
            {matched.heldBack.length > 0 && (
              <details className="plain">
                <summary>Held back for your timeline ({matched.heldBack.length})</summary>
                <ul className="held">
                  {matched.heldBack.map(({ investment, reason }) => (
                    <li key={investment.id}>
                      <strong>{investment.name}</strong>
                      <p className="muted small">{reason}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <p className="disclaimer">
              Estimated values assume {formatINR(monthly)} a month plus what you have already saved. Returns are illustrative, never guaranteed, and do
              not change the feasibility verdict above.
            </p>
          </>
        )}
      </section>

      {/* 6. Save */}
      <section className="section" aria-labelledby="save-title">
        <h2 id="save-title">Save this as a goal</h2>
        <p className="section-note">
          Saves the goal with {changed ? 'your what-if date and monthly amount' : 'the date and monthly amount below'}. Your income and expenses stay as you entered
          them.
        </p>
        <div className="grid-3">
          <label className="field" htmlFor="save-name">
            <span className="field-label">Goal name</span>
            <span className="input-wrap">
              <input id="save-name" value={name} onChange={(e) => setName(e.target.value)} />
            </span>
          </label>
          <CurrencyInput id="save-planned" label="Planned each month" value={planned} onChange={setPlannedOverride} />
          <div className="field">
            <span className="field-label">Target date</span>
            <span className="input-wrap"><input readOnly value={formatDate(saveDate)} aria-label="Target date" /></span>
          </div>
        </div>
        {planned > adjusted.capacity && (
          <div className="notice warn">
            {formatINR(planned)} is more than the {formatINR(adjusted.capacity)} you can currently set aside. Plan for spending less or earning more to
            match it.
          </div>
        )}
        {options.length > 0 && (
          <label className="field" htmlFor="save-ref" style={{ maxWidth: 420 }}>
            <span className="field-label">Track my projection with</span>
            <span className="input-wrap">
              <select id="save-ref" value={chosenRef?.id || ''} onChange={(e) => setRefId(e.target.value)}>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>{o.name} at {o.rate}%</option>
                ))}
              </select>
            </span>
            <span className="field-hint">The plan keeps today’s rate as its original assumption. You will see how live data moves it later.</span>
          </label>
        )}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                name: name.trim(),
                category: draft.category,
                targetAmount: target,
                targetDate: saveDate,
                riskComfort: risk,
                startSavings: existing,
                plannedMonthly: planned,
                referenceOptionId: chosenRef ? chosenRef.id : null,
                original: chosenRef
                  ? {
                      capturedAt: new Date().toISOString(),
                      rate: chosenRef.rate,
                      rateKey: chosenRef.rateKey,
                      rateSource: chosenRef.source,
                      rateUpdated: chosenRef.lastUpdated,
                      rateLive: chosenRef.live,
                      plannedMonthly: planned,
                      targetDate: saveDate,
                      targetAmount: target,
                      existing,
                      projectedValue: projectInvestment({ existing, monthly: planned, annualRate: chosenRef.rate, months: monthsUntil(saveDate) }).value,
                    }
                  : null,
              })
            }
          >
            Save goal
          </button>
        </div>
      </section>
    </div>
  );
}

function compareLabel(scenario, current) {
  const now = scenario.result.evaluation.monthsNeeded;
  const before = current.result.evaluation.monthsNeeded;
  if (!Number.isFinite(now)) return 'Still no monthly room';
  if (!Number.isFinite(before)) return 'Now reachable';
  const diff = before - now;
  if (diff === 0) return 'Same as current';
  return diff > 0 ? `${formatMonths(diff)} sooner` : `${formatMonths(-diff)} later`;
}
