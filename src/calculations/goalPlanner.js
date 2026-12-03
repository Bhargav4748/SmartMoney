// The Feasibility Engine. Status is decided by CONTRIBUTIONS ONLY.
// Investment growth is never allowed to make an unreachable goal look reachable.

import { contributionCapacity, monthlySurplus, projectSavingsOnly, requiredMonthly } from './affordability.js';
import { monthsToReach, dateAfterMonths } from './timelineCalculator.js';
import { formatINR, formatMonths } from '../utils/format.js';

export const STATUS = {
  ACHIEVED: 'achieved',
  ON_TRACK: 'on-track',
  CLOSE: 'close',
  NOT_REALISTIC: 'not-realistic',
};

export const STATUS_LABEL = {
  [STATUS.ACHIEVED]: 'Goal funded',
  [STATUS.ON_TRACK]: 'On track',
  [STATUS.CLOSE]: 'Needs a small adjustment',
  [STATUS.NOT_REALISTIC]: 'Not realistic yet',
};

/** "Close" means the required monthly amount is within 25% of what you can save. */
export const CLOSE_RATIO = 1.25;
const EPS = 0.005;

export function validateGoalInputs({ target, months }) {
  const errors = [];
  if (!(target > 0)) errors.push('Enter a target amount greater than zero.');
  if (!(months > 0)) errors.push('Pick a target date in the future.');
  return errors;
}

/**
 * Evaluate one goal.
 * @param {number} target           goal amount
 * @param {number} existing         already saved toward the goal
 * @param {number} capacity         money that can go toward it every month (>= 0)
 * @param {number} months           number of monthly contributions before the date
 */
export function evaluateGoal({ target, existing = 0, capacity = 0, months = 0 }) {
  const cap = Math.max(0, Number(capacity) || 0);
  const saved = Math.max(0, Number(existing) || 0);
  const remaining = Math.max(0, target - saved);
  const required = requiredMonthly({ target, existing: saved, months });
  const projected = projectSavingsOnly({ existing: saved, monthly: cap, months });
  const shortfall = Math.max(0, target - projected);
  const monthsNeeded = monthsToReach({ target, existing: saved, monthly: cap });

  let status;
  if (remaining <= EPS) status = STATUS.ACHIEVED;
  else if (cap <= 0 || months <= 0) status = STATUS.NOT_REALISTIC;
  else if (projected >= target - EPS) status = STATUS.ON_TRACK;
  else if (required <= cap * CLOSE_RATIO) status = STATUS.CLOSE;
  else status = STATUS.NOT_REALISTIC;

  const evaluation = {
    status,
    target,
    existing: saved,
    capacity: cap,
    months,
    remaining,
    required: Number.isFinite(required) ? required : Infinity,
    projected,
    shortfall,
    monthsNeeded,
    monthsEarly: status === STATUS.ON_TRACK ? Math.max(0, months - monthsNeeded) : 0,
    extraMonthly: Number.isFinite(required) ? Math.max(0, required - cap) : Infinity,
    extraMonths: Number.isFinite(monthsNeeded) ? Math.max(0, monthsNeeded - months) : Infinity,
    noCapacity: cap <= 0,
    fundedShare: target > 0 ? Math.min(1, projected / target) : 0,
  };
  return { ...evaluation, ...explainEvaluation(evaluation) };
}

/** Plain-language headline and detail for a result. */
export function explainEvaluation(ev) {
  switch (ev.status) {
    case STATUS.ACHIEVED:
      return {
        headline: 'This goal is already funded.',
        detail: 'Your savings already cover the target, so there is nothing more to plan or invest for.',
      };
    case STATUS.ON_TRACK: {
      const early = ev.monthsEarly >= 1 ? ` You would get there about ${formatMonths(ev.monthsEarly)} early.` : '';
      return {
        headline: 'Your target fits the timeline.',
        detail: `Saving ${formatINR(ev.capacity)} a month gives you ${formatINR(ev.projected)} by the target date, which covers ${formatINR(ev.target)}.${early}`,
      };
    }
    case STATUS.CLOSE:
      return {
        headline: 'You are very close.',
        detail: `You are ${formatINR(ev.shortfall)} short. Saving ${formatINR(Math.ceil(ev.extraMonthly))} more a month, or waiting about ${formatMonths(ev.extraMonths)} longer, closes the gap.`,
      };
    default:
      if (ev.months <= 0) {
        return {
          headline: 'The target date has passed.',
          detail: 'Choose a date in the future to plan this goal.',
        };
      }
      if (ev.noCapacity) {
        return {
          headline: 'Your income and expenses leave no monthly room for this goal.',
          detail: 'Lower expenses or raise income first. Until there is a monthly surplus, this goal cannot move forward.',
        };
      }
      return {
        headline: 'This target is out of reach on the current timeline.',
        detail: `You can put aside ${formatINR(ev.capacity)} a month, but this goal needs ${formatINR(Math.ceil(ev.required))} a month. At your current pace it would take ${formatMonths(ev.monthsNeeded)}.`,
      };
  }
}

/**
 * "What would make this achievable?"  Each lever is calculated on its own so the user can compare.
 */
export function closeTheGap(ev, { income = 0, expenses = 0, from = new Date() } = {}) {
  if (ev.status === STATUS.ACHIEVED || ev.status === STATUS.ON_TRACK) return null;
  const extraMonthly = ev.extraMonthly;
  const extendReach = Number.isFinite(ev.monthsNeeded) && ev.monthsNeeded <= 600;
  const canCutEnough = Number.isFinite(extraMonthly) && extraMonthly <= expenses;

  const halfExtra = Number.isFinite(extraMonthly) ? Math.ceil(extraMonthly / 2) : 0;
  const combinedMonths = monthsToReach({ target: ev.target, existing: ev.existing, monthly: ev.capacity + halfExtra });

  return {
    increaseSaving: {
      requiredMonthly: ev.required,
      extraMonthly,
    },
    reduceExpenses: {
      reduceBy: extraMonthly,
      newExpenses: Math.max(0, expenses - extraMonthly),
      possible: canCutEnough,
    },
    increaseIncome: {
      increaseBy: extraMonthly,
      newIncome: income + (Number.isFinite(extraMonthly) ? extraMonthly : 0),
    },
    extendTimeline: {
      monthsNeeded: ev.monthsNeeded,
      extraMonths: ev.extraMonths,
      newDate: extendReach ? dateAfterMonths(ev.monthsNeeded, from) : null,
      possible: extendReach,
    },
    combined: {
      extraMonthly: halfExtra,
      monthsNeeded: combinedMonths,
      newDate: Number.isFinite(combinedMonths) ? dateAfterMonths(combinedMonths, from) : null,
    },
  };
}

/**
 * Scenario simulator. Every input can be nudged; the goal is re-evaluated from scratch.
 */
export function simulateScenario({
  income,
  expenses,
  existing,
  target,
  months,
  incomeIncrease = 0,
  expenseReduction = 0,
  extraSaving = 0,
  extendMonths = 0,
  from = new Date(),
}) {
  const newIncome = income + incomeIncrease;
  const newExpenses = Math.max(0, expenses - expenseReduction);
  const surplus = monthlySurplus(newIncome, newExpenses);
  const capacity = contributionCapacity(newIncome, newExpenses) + Math.max(0, extraSaving);
  const totalMonths = months + extendMonths;
  const evaluation = evaluateGoal({ target, existing, capacity, months: totalMonths });
  return {
    income: newIncome,
    expenses: newExpenses,
    surplus,
    capacity,
    months: totalMonths,
    evaluation,
    reachDate: dateAfterMonths(evaluation.monthsNeeded, from),
  };
}

/**
 * Side-by-side comparison used in the planner:
 * current | cut expenses | raise income | your mix
 */
export function compareScenarios(base, { expenseCut, incomeRise, mix }) {
  const scenarios = [
    { id: 'current', label: 'Current plan', changes: {} },
    { id: 'cut', label: `Cut expenses by ${formatINR(expenseCut)}`, changes: { expenseReduction: expenseCut } },
    { id: 'raise', label: `Raise income by ${formatINR(incomeRise)}`, changes: { incomeIncrease: incomeRise } },
    { id: 'mix', label: 'Your mix', changes: mix },
  ];
  const baseline = simulateScenario({ ...base });
  return scenarios.map((s) => {
    const result = simulateScenario({ ...base, ...s.changes });
    const saved = Number.isFinite(baseline.evaluation.monthsNeeded) && Number.isFinite(result.evaluation.monthsNeeded)
      ? baseline.evaluation.monthsNeeded - result.evaluation.monthsNeeded
      : null;
    return { ...s, result, monthsSaved: saved };
  });
}
