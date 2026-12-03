import { formatINR } from '../utils/format.js';
import DataInfo from './DataInfo.jsx';

/** "Compare your possible paths": savings alone, then each eligible option at its current rate. */
export default function PathsTable({ paths, target }) {
  return (
    <div className="stack">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Path</th>
              <th scope="col">Assumption</th>
              <th scope="col">Estimated by your date</th>
              <th scope="col">Against {formatINR(target)}</th>
            </tr>
          </thead>
          <tbody>
            {paths.rows.map((row) => (
              <tr key={row.id}>
                <th scope="row" style={{ color: 'var(--text)', fontWeight: 600 }}>
                  {row.label}
                  {row.illustrative && <span className="muted small"> (illustrative)</span>}
                </th>
                <td>
                  {row.assumption}
                  {row.rateInfo && <DataInfo item={row.rateInfo} label={`${row.label} rate`} />}
                </td>
                <td>{formatINR(row.value)}</td>
                <td className={row.reaches ? 'best' : 'bad'}>{row.reaches ? 'Reaches target' : `Short by ${formatINR(row.shortBy)}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paths.stillShort ? (
        <div className="notice warn">
          Still short of target. Even the strongest path here falls {formatINR(paths.shortBy)} short, so returns alone will not fix this plan.
          The levers above are what change the result.
        </div>
      ) : (
        <p className="muted small">
          {paths.rows[0].reaches
            ? 'Your savings alone reach the target. Returns would be a bonus, not a promise.'
            : 'Some paths reach the target once returns are counted. SmartMoney still judges your plan on savings alone, because returns are illustrative and not guaranteed.'}
        </p>
      )}
    </div>
  );
}
