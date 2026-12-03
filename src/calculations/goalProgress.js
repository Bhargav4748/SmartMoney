// Live status for goals saved by the user. Progress is explained, not just shown as a percentage.

import { evaluateGoal, STATUS } from './goalPlanner.js';
import { monthsUntil } from '../utils/dates.js';
import { formatINR, formatMonths } from '../utils/format.js';

export function goalSaved(goal) {
  const contributed = (goal.contributions || []).reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  return (Number(goal.startSavings) || 0) + contributed;
}

export function describeGoal(goal, now = new Date()) {
  const current = goalSaved(goal);
  const completed = Boolean(goal.completedAt) || current >= goal.targetAmount;
  const monthsLeft = monthsUntil(goal.targetDate, now);
  const evaluation = evaluateGoal({
    target: goal.targetAmount,
    existing: current,
    capacity: goal.plannedMonthly || 0,
    months: monthsLeft,
  });

  const progress = goal.targetAmount > 0 ? Math.min(1, current / goal.targetAmount) : 0;
  const status = completed ? STATUS.ACHIEVED : evaluation.status;
  return { current, completed, monthsLeft, evaluation, progress, status, message: progressMessage({ goal, completed, monthsLeft, evaluation }) };
}

function progressMessage({ goal, completed, monthsLeft, evaluation }) {
  if (completed) return 'Goal complete. Every rupee of the target is saved.';
  if (monthsLeft <= 0) return 'The target date has passed. Extend the date or add money to keep this goal alive.';
  if (!(goal.plannedMonthly > 0)) {
    return `Set a monthly amount. This goal needs about ${formatINR(Math.ceil(evaluation.required))} a month to finish on time.`;
  }
  if (evaluation.status === STATUS.ON_TRACK) {
    return evaluation.monthsEarly >= 1
      ? `You are on track to reach your target about ${formatMonths(evaluation.monthsEarly)} before your selected date.`
      : 'You are on track to reach your target right around your selected date.';
  }
  const gap = Math.ceil(evaluation.required - goal.plannedMonthly);
  return `Your planned ${formatINR(goal.plannedMonthly)} a month is ${formatINR(gap)} below the ${formatINR(Math.ceil(evaluation.required))} this timeline needs.`;
}

/** Are all planned monthly amounts more than the user's surplus? */
export function allocationSummary(goals, surplus) {
  const active = goals.filter((g) => !describeGoal(g).completed);
  const planned = active.reduce((sum, g) => sum + (Number(g.plannedMonthly) || 0), 0);
  return { planned, surplus, over: planned > surplus + 0.5, overBy: Math.max(0, planned - surplus), left: Math.max(0, surplus - planned) };
}

/** One-sentence insight for the dashboard. */
export function insightForGoal(goal, now = new Date()) {
  const info = describeGoal(goal, now);
  if (info.completed || info.monthsLeft <= 0) return null;
  const ev = info.evaluation;
  const planned = goal.plannedMonthly || 0;
  if (!(planned > 0)) return `${goal.name} has no monthly amount set yet. It needs about ${formatINR(Math.ceil(ev.required))} a month to finish on time.`;
  if (ev.status === STATUS.ON_TRACK) {
    return ev.monthsEarly >= 1
      ? `At ${formatINR(planned)} a month, ${goal.name} is about ${formatMonths(ev.monthsEarly)} ahead of your original target date.`
      : `At ${formatINR(planned)} a month, ${goal.name} lands right around your target date.`;
  }
  return Number.isFinite(ev.monthsNeeded)
    ? `At ${formatINR(planned)} a month, ${goal.name} would finish about ${formatMonths(Math.max(0, ev.monthsNeeded - info.monthsLeft))} after your target date.`
    : `At the current pace ${goal.name} cannot be reached. Raise the monthly amount to move it forward.`;
}
