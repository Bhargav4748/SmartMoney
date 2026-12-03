import { useAppState } from '../hooks/useAppState.jsx';
import { formatINR, formatPercent } from '../utils/format.js';
import { formatStamp } from '../utils/dates.js';
import DataInfo from './DataInfo.jsx';

function rateText(item) {
  if (item.low != null && item.high != null) return `${formatPercent(item.low, 2)} – ${formatPercent(item.high, 2)}`;
  return formatPercent(item.rate, 2);
}

function Change({ pct }) {
  if (pct == null) return null;
  const up = pct >= 0;
  return <span className={up ? 'good' : 'bad'}>{up ? '▲' : '▼'} {Math.abs(pct)}%</span>;
}

function Pulse({ title, value, sub, info, label, children }) {
  return (
    <div className="pulse-item">
      <span className="muted small">{title}<DataInfo item={info} label={label} /></span>
      <strong className="pulse-value">{value}</strong>
      <span className="small muted">{sub}</span>
      {children}
    </div>
  );
}

export default function MarketPulse() {
  const { market } = useAppState();
  const { rates, market: quotes, live, error, warnings, fetchedAt } = market;
  const stale = [rates.fd, rates.rd, quotes.gold, quotes.nifty].some((x) => x?.stale);

  return (
    <section className="section" aria-labelledby="pulse-title">
      <div className="row between">
        <div>
          <h2 id="pulse-title">Market pulse</h2>
          <p className="section-note">Financial conditions used in your simulations.</p>
        </div>
        <span className={`pill ${live ? 'low' : ''}`}>{live ? 'Live feed connected' : 'Default assumptions'}</span>
      </div>

      <div className="pulse">
        <Pulse title="Fixed deposit" value={rateText(rates.fd)} sub={rates.fd.live ? `Indicative. Updated ${formatStamp(rates.fd.lastUpdated)}` : 'Default assumption'} info={rates.fd} label="fixed deposit rates" />
        <Pulse title="Recurring deposit" value={rateText(rates.rd)} sub={rates.rd.live ? `Indicative. Updated ${formatStamp(rates.rd.lastUpdated)}` : 'Default assumption'} info={rates.rd} label="recurring deposit rates" />
        <Pulse
          title="Gold"
          value={quotes.gold ? `${formatINR(quotes.gold.value)}` : 'No feed'}
          sub={quotes.gold ? `${quotes.gold.unit}. Updated ${formatStamp(quotes.gold.lastUpdated)}` : 'Connect a data feed to see gold prices'}
          info={quotes.gold}
          label="the gold price"
        >
          {quotes.gold && <Change pct={quotes.gold.changePct} />}
        </Pulse>
        <Pulse
          title="NIFTY 50"
          value={quotes.nifty ? Math.round(quotes.nifty.value).toLocaleString('en-IN') : 'No feed'}
          sub={quotes.nifty ? `Updated ${formatStamp(quotes.nifty.lastUpdated)}` : 'Connect a data feed to see index levels'}
          info={quotes.nifty}
          label="the NIFTY 50 index"
        >
          {quotes.nifty && <Change pct={quotes.nifty.changePct} />}
        </Pulse>
      </div>

      {stale && <div className="notice warn">Some data is more than a week old. Estimates that use it are less reliable.</div>}
      {error && <div className="notice bad">The last refresh failed: {error} Showing the last good data.</div>}
      {warnings?.length > 0 && !error && (
        <details className="plain">
          <summary>{warnings.length} data note{warnings.length > 1 ? 's' : ''}</summary>
          <ul className="why">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </details>
      )}
      <p className="disclaimer">
        {fetchedAt ? `Last checked ${formatStamp(fetchedAt)}. ` : 'No feed has been checked. '}
        Indicative figures for simulation only, not offers or advice.
      </p>
    </section>
  );
}
