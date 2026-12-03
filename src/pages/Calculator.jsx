import { useMemo, useState } from 'react';
import { CurrencyInput, NumberInput } from '../components/CurrencyInput.jsx';
import LineChart from '../components/LineChart.jsx';
import { compoundInterest, emi, fd, goalCalculator, investmentGrowth, rd, simpleInterest, sip } from '../calculations/financeCalculators.js';
import { growthSeries } from '../calculations/investmentCalculator.js';
import { formatINR } from '../utils/format.js';

const ESTIMATE_NOTE = 'Estimated value. Actual returns are not guaranteed.';

const money = (key, label, def) => ({ key, label, type: 'money', def });
const percent = (key, label, def) => ({ key, label, type: 'percent', def });
const years = (key, label, def) => ({ key, label, type: 'years', def });

function seriesFrom(fn, months) {
  const step = Math.max(1, Math.ceil(months / 48));
  const points = [];
  for (let m = 0; m <= months; m += step) points.push({ month: m, ...fn(m) });
  if (points[points.length - 1]?.month !== months) points.push({ month: months, ...fn(months) });
  return points;
}

const growthOutput = (r, points) => ({
  headline: { label: 'Estimated future value', value: formatINR(r.value) },
  split: [
    { label: 'Invested', value: formatINR(r.invested) },
    { label: 'Estimated growth', value: formatINR(r.growth) },
  ],
  points,
  note: ESTIMATE_NOTE,
});

const CALCULATORS = [
  {
    id: 'sip',
    label: 'SIP',
    fields: [money('monthly', 'Monthly investment', 5000), percent('rate', 'Expected annual return', 10), years('years', 'Duration', 5)],
    run: (v) => {
      const r = sip({ monthly: v.monthly, annualRate: v.rate, years: v.years });
      return growthOutput(r, growthSeries({ monthly: v.monthly, annualRate: v.rate, months: r.months, step: Math.max(1, Math.ceil(r.months / 48)) }));
    },
  },
  {
    id: 'rd',
    label: 'RD',
    fields: [money('monthly', 'Monthly deposit', 5000), percent('rate', 'Interest rate', 6.5), years('years', 'Duration', 1)],
    run: (v) => {
      const r = rd({ monthly: v.monthly, annualRate: v.rate, years: v.years });
      return { ...growthOutput(r, seriesFrom((m) => rd({ monthly: v.monthly, annualRate: v.rate, years: m / 12 }), r.months)), headline: { label: 'Estimated maturity value', value: formatINR(r.value) } };
    },
  },
  {
    id: 'fd',
    label: 'FD',
    fields: [money('principal', 'Deposit amount', 100000), percent('rate', 'Interest rate', 6.8), years('years', 'Duration', 1)],
    run: (v) => {
      const r = fd({ principal: v.principal, annualRate: v.rate, years: v.years });
      return { ...growthOutput(r, seriesFrom((m) => fd({ principal: v.principal, annualRate: v.rate, years: m / 12 }), r.months)), headline: { label: 'Estimated maturity value', value: formatINR(r.value) } };
    },
  },
  {
    id: 'compound',
    label: 'Compound interest',
    fields: [
      money('principal', 'Starting amount', 100000),
      percent('rate', 'Annual interest rate', 8),
      years('years', 'Duration', 5),
      { key: 'freq', label: 'Compounded', type: 'select', def: 12, options: [[1, 'Yearly'], [2, 'Half-yearly'], [4, 'Quarterly'], [12, 'Monthly']] },
    ],
    run: (v) => {
      const r = compoundInterest({ principal: v.principal, annualRate: v.rate, years: v.years, timesPerYear: Number(v.freq) });
      return growthOutput(r, seriesFrom((m) => {
        const x = compoundInterest({ principal: v.principal, annualRate: v.rate, years: m / 12, timesPerYear: Number(v.freq) });
        return { invested: x.invested, value: x.value };
      }, r.months));
    },
  },
  {
    id: 'simple',
    label: 'Simple interest',
    fields: [money('principal', 'Starting amount', 100000), percent('rate', 'Annual interest rate', 8), years('years', 'Duration', 2)],
    run: (v) => {
      const r = simpleInterest({ principal: v.principal, annualRate: v.rate, years: v.years });
      return { ...growthOutput(r, null), headline: { label: 'Total amount', value: formatINR(r.value) }, note: 'Simple interest is earned only on the starting amount.' };
    },
  },
  {
    id: 'goal',
    label: 'Goal',
    fields: [money('target', 'Target amount', 1000000), money('existing', 'Already saved', 50000), percent('rate', 'Expected annual return', 8), years('years', 'Time available', 3)],
    run: (v) => {
      const r = goalCalculator({ target: v.target, existing: v.existing, annualRate: v.rate, years: v.years });
      return {
        headline: { label: 'Save each month (savings only)', value: formatINR(Math.ceil(r.plain)) },
        split: [
          { label: `If money grows at ${v.rate}%`, value: formatINR(Math.ceil(r.withGrowth)) },
          { label: 'Difference from growth', value: formatINR(Math.max(0, Math.floor(r.difference))) },
        ],
        points: null,
        note: 'The savings-only figure is what SmartMoney uses to judge feasibility. Growth is a possible bonus, not a promise.',
      };
    },
  },
  {
    id: 'emi',
    label: 'Loan / EMI',
    fields: [money('principal', 'Loan amount', 1000000), percent('rate', 'Annual interest rate', 9), years('years', 'Loan term', 5)],
    run: (v) => {
      const r = emi({ principal: v.principal, annualRate: v.rate, years: v.years });
      return {
        headline: { label: 'Monthly EMI', value: formatINR(r.payment) },
        split: [
          { label: 'Total interest', value: formatINR(r.totalInterest) },
          { label: 'Total you repay', value: formatINR(r.totalPaid) },
        ],
        points: null,
        note: 'Assumes a fixed rate and equal monthly instalments. Fees are not included.',
      };
    },
  },
  {
    id: 'growth',
    label: 'Investment growth',
    fields: [money('lumpSum', 'Starting amount', 100000), money('monthly', 'Monthly investment', 5000), percent('rate', 'Expected annual return', 10), years('years', 'Duration', 5)],
    run: (v) => {
      const r = investmentGrowth({ lumpSum: v.lumpSum, monthly: v.monthly, annualRate: v.rate, years: v.years });
      return growthOutput(r, growthSeries({ existing: v.lumpSum, monthly: v.monthly, annualRate: v.rate, months: r.months, step: Math.max(1, Math.ceil(r.months / 48)) }));
    },
  },
];

const defaultsFor = (calc) => Object.fromEntries(calc.fields.map((f) => [f.key, f.def]));

export default function Calculator() {
  const [activeId, setActiveId] = useState('sip');
  const [store, setStore] = useState(() => Object.fromEntries(CALCULATORS.map((c) => [c.id, defaultsFor(c)])));

  const calc = CALCULATORS.find((c) => c.id === activeId);
  const values = store[activeId];
  const setValue = (key, value) => setStore((s) => ({ ...s, [activeId]: { ...s[activeId], [key]: value } }));

  const output = useMemo(() => {
    try {
      const out = calc.run(values);
      const flat = JSON.stringify(out.headline.value);
      return flat.includes('NaN') ? null : out;
    } catch {
      return null;
    }
  }, [calc, values]);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Smart calculator</h1>
        <p className="lead">Pick a calculation and change the numbers. Results update as you type.</p>
      </header>

      <div className="segmented" role="group" aria-label="Choose calculation">
        {CALCULATORS.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={c.id === activeId} onClick={() => setActiveId(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="calc">
        <section className="panel stack" aria-label={`${calc.label} inputs`}>
          {calc.fields.map((f) => {
            const id = `calc-${calc.id}-${f.key}`;
            if (f.type === 'money') return <CurrencyInput key={id} id={id} label={f.label} value={values[f.key]} onChange={(v) => setValue(f.key, v)} />;
            if (f.type === 'select')
              return (
                <label key={id} className="field" htmlFor={id}>
                  <span className="field-label">{f.label}</span>
                  <span className="input-wrap">
                    <select id={id} value={values[f.key]} onChange={(e) => setValue(f.key, Number(e.target.value))}>
                      {f.options.map(([val, text]) => (
                        <option key={val} value={val}>{text}</option>
                      ))}
                    </select>
                  </span>
                </label>
              );
            return (
              <NumberInput
                key={id}
                id={id}
                label={f.label}
                value={values[f.key]}
                onChange={(v) => setValue(f.key, v)}
                suffix={f.type === 'percent' ? '%' : 'years'}
                step={f.type === 'years' ? 0.5 : 0.1}
              />
            );
          })}
        </section>

        <section className="panel glow calc-result" aria-live="polite" aria-label="Result">
          {output ? (
            <>
              <div className="stack" style={{ gap: 4 }}>
                <span className="muted">{output.headline.label}</span>
                <span className="big">{output.headline.value}</span>
              </div>
              <div className="split">
                {output.split.map((s) => (
                  <div key={s.label}>
                    <span className="muted small">{s.label}</span>
                    <strong>{s.value}</strong>
                  </div>
                ))}
              </div>
              {output.points && <LineChart points={output.points} />}
              <p className="disclaimer">{output.note}</p>
            </>
          ) : (
            <p className="muted">Enter valid numbers, with a duration above zero, to see a result.</p>
          )}
        </section>
      </div>
    </div>
  );
}
export { CALCULATORS };
