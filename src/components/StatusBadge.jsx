import { STATUS_LABEL } from '../calculations/goalPlanner.js';

export default function StatusBadge({ status, label }) {
  return <span className={`badge ${status}`}>{label || STATUS_LABEL[status]}</span>;
}
