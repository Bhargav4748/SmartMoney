import { useState } from 'react';
import { INVESTMENTS, LIQUIDITY_LABEL } from '../data/investments.js';
import { useRates } from '../hooks/useRates.js';
import InvestmentCard from '../components/InvestmentCard.jsx';

const FILTERS = [
  { id: 'all', label: 'All options' },
  { id: 'low', label: 'Low risk' },
  { id: 'moderate', label: 'Moderate risk' },
  { id: 'high', label: 'Higher risk' },
];

export default function Investments({ navigate }) {
  const [filter, setFilter] = useState('all');
  const { rates, live, error } = useRates();

  const shown = INVESTMENTS.filter((i) => filter === 'all' || i.risk === filter);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Investments</h1>
        <p className="lead">
          A plain guide to each option: how risky it is, how quickly you can get your money out, and how long it suits.
        </p>
      </header>

      <div className={`notice ${live ? '' : 'warn'}`}>
        {live
          ? 'Rates below come from the connected data feed. Each one shows its source and last update.'
          : 'Rates below are SmartMoney default assumptions, not live market data. Connect a rate feed to show current figures.'}
        {error ? ` (Feed problem: ${error})` : ''}
      </div>

      <div className="row between">
        <div className="segmented" role="group" aria-label="Filter by risk">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-small" onClick={() => navigate('planner')}>
          Match options to my goal
        </button>
      </div>

      <div className="option-list">
        {shown.map((item) => {
          const rate = rates[item.rateKey];
          return (
            <InvestmentCard
              key={item.id}
              option={{ ...item, liquidityLabel: LIQUIDITY_LABEL[item.liquidity], rate: rate.rate, source: rate.source, lastUpdated: rate.lastUpdated, live: rate.live }}
            />
          );
        })}
      </div>
      <p className="disclaimer">
        SmartMoney is an educational planner, not a financial adviser. Illustrative estimates only; actual rates and returns may vary.
      </p>
    </div>
  );
}
