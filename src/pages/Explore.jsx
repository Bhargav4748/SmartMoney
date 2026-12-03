import { useState } from 'react';
import { EXPLORER_GROUPS, INVESTMENTS, LIQUIDITY_LABEL } from '../data/investments.js';
import { useRates } from '../hooks/useRates.js';
import InvestmentCard from '../components/InvestmentCard.jsx';
import MarketPulse from '../components/MarketPulse.jsx';

const FILTERS = [
  { id: 'all', label: 'All options' },
  { id: 'low', label: 'Low risk' },
  { id: 'moderate', label: 'Moderate risk' },
  { id: 'high', label: 'Higher risk' },
];

export default function Explore({ navigate }) {
  const [filter, setFilter] = useState('all');
  const { rates } = useRates();

  return (
    <div className="page">
      <header className="page-head">
        <h1>Explore</h1>
        <p className="lead">
          A plain guide to each option: what it is, how risky it is, how quickly you can get your money out, and what can go wrong.
          Nothing here tells you what to buy.
        </p>
      </header>

      <MarketPulse />

      <section className="section" aria-label="Options">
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

        {EXPLORER_GROUPS.map((group) => {
          const items = INVESTMENTS.filter((i) => i.explorerGroup === group.id && (filter === 'all' || i.risk === filter));
          if (items.length === 0) return null;
          return (
            <div key={group.id} className="stack" aria-label={group.label}>
              <div>
                <h2 style={{ fontSize: '1.25rem' }}>{group.label}</h2>
                <p className="muted small">{group.blurb}</p>
              </div>
              <div className="option-list">
                {items.map((item) => {
                  const rate = rates[item.rateKey];
                  return (
                    <InvestmentCard
                      key={item.id}
                      option={{ ...item, liquidityLabel: LIQUIDITY_LABEL[item.liquidity], rate: rate.rate, rateInfo: rate, source: rate.source, lastUpdated: rate.lastUpdated, live: rate.live }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <p className="disclaimer">
        SmartMoney is an educational planner, not a financial adviser. Illustrative estimates only; actual rates and returns may vary.
      </p>
    </div>
  );
}
