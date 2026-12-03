// Builds a printable "Financial summary" document. The user saves it as PDF from the print dialog.

import { describeGoal } from '../calculations/goalProgress.js';
import { STATUS_LABEL } from '../calculations/goalPlanner.js';
import { contributionCapacity, monthlySurplus } from '../calculations/affordability.js';
import { formatINR } from '../utils/format.js';
import { formatDate, formatMonthYear } from '../utils/dates.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function buildSummaryHTML(state, now = new Date()) {
  const { profile, goals, user } = state;
  const rows = goals
    .map((g) => {
      const info = describeGoal(g, now);
      return `<tr><td>${esc(g.name)}</td><td>${esc(formatINR(g.targetAmount))}</td><td>${esc(formatINR(info.current))}</td><td>${esc(formatMonthYear(g.targetDate))}</td><td>${esc(formatINR(g.plannedMonthly || 0))}</td><td>${esc(info.completed ? 'Completed' : STATUS_LABEL[info.status])}</td></tr>`;
    })
    .join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SmartMoney summary</title>
<style>
  body{font:15px/1.5 system-ui,sans-serif;color:#111;margin:40px auto;max-width:760px;padding:0 20px}
  h1{margin:0 0 4px}h2{margin:28px 0 8px;font-size:1.1rem}
  table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ddd;text-align:left;padding:8px 6px}
  th{color:#555;font-weight:600}.muted{color:#666}dl{display:grid;grid-template-columns:1fr auto;gap:6px 24px;max-width:420px}dd{margin:0;font-weight:600}
</style></head><body>
<h1>SmartMoney summary</h1>
<p class="muted">${esc(user?.name ? `Prepared for ${user.name}. ` : '')}Generated ${esc(formatDate(now))}.</p>
<h2>Monthly picture</h2>
<dl><dt>Income</dt><dd>${esc(formatINR(profile.income))}</dd><dt>Expenses</dt><dd>${esc(formatINR(profile.expenses))}</dd><dt>Surplus</dt><dd>${esc(formatINR(monthlySurplus(profile.income, profile.expenses)))}</dd><dt>Monthly capacity for goals</dt><dd>${esc(formatINR(contributionCapacity(profile.income, profile.expenses)))}</dd><dt>Current savings</dt><dd>${esc(formatINR(profile.savings))}</dd></dl>
<h2>Goals</h2>
${goals.length ? `<table><thead><tr><th>Goal</th><th>Target</th><th>Saved</th><th>By</th><th>Planned / month</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="muted">No goals yet.</p>'}
<p class="muted" style="margin-top:32px">Status is judged on savings alone. Any growth estimates are illustrative and not guaranteed. SmartMoney is an educational planner, not financial advice.</p>
</body></html>`;
}
