import { formatINR, formatPercent } from '../utils/format.js';
import DataInfo from './DataInfo.jsx';

/**
 * One investment option.
 *  - matched view : why it appeared, plus an illustrative projection
 *  - explore view : what it is, current indicative data, why consider it, what can go wrong
 * There is deliberately no "buy" button anywhere.
 */
export default function InvestmentCard({ option, monthly, matched = false }) {
  const { projection } = option;
  const rateInfo = option.rateInfo || { rate: option.rate, source: option.source, lastUpdated: option.lastUpdated, live: option.live, stale: option.stale };
  return (
    <article className="option">
      <div>
        <h3>{option.name}</h3>
        <p className="muted small">{option.group}</p>
        <div className="option-facts">
          <span className={`pill ${option.risk}`}>Risk: {option.risk}</span>
          <span className="pill">Liquidity: {option.liquidityLabel || option.liquidity}</span>
          <span className="pill">Suits: {option.horizon.toLowerCase()}</span>
        </div>
        <p>{option.summary}</p>
        {matched ? (
          <>
            <p style={{ marginTop: 14, fontWeight: 600 }}>Why SmartMoney matched it</p>
            <ul className="why">
              {option.why.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="muted" style={{ marginTop: 12 }}>
            <strong style={{ color: 'var(--text)', fontWeight: 600 }}>Why someone might consider it:</strong> {option.whyConsider}
          </p>
        )}
      </div>

      <div className="stack" style={{ gap: 12 }}>
        {matched && projection ? (
          <dl className="figures">
            <div>
              <dt>Contribution</dt>
              <dd>{formatINR(monthly)}/month</dd>
            </div>
            <div>
              <dt>Estimated value</dt>
              <dd className="good">{formatINR(projection.value)}</dd>
            </div>
            <div>
              <dt>Estimated growth</dt>
              <dd>{formatINR(projection.growth)}</dd>
            </div>
            <div>
              <dt>Monthly needed at this rate</dt>
              <dd>{formatINR(Math.ceil(option.neededAtRate))}</dd>
            </div>
          </dl>
        ) : (
          <dl className="figures">
            <div>
              <dt>{rateInfo.live ? 'Current indicative rate' : 'Assumed rate'}<DataInfo item={rateInfo} label={`${option.name} rate`} /></dt>
              <dd>{formatPercent(option.rate, 2)} a year</dd>
            </div>
          </dl>
        )}
        {matched && (
          <p className="small muted">
            Uses {formatPercent(option.rate, 2)} a year<DataInfo item={rateInfo} label={`${option.name} rate`} />
            {rateInfo.live ? '' : ' (default assumption, not live)'}.
          </p>
        )}
        <p className="small muted">
          <strong style={{ color: 'var(--text)', fontWeight: 600 }}>What can go wrong:</strong> {option.downside}
        </p>
        <p className="disclaimer">Illustrative estimate only. Actual rates and returns may vary.</p>
      </div>
    </article>
  );
}
