// "Why did my projection change?"  Live data must never silently rewrite an old plan, so each
// goal keeps the assumptions it was created with and we compare against today's data.

import { investmentById } from '../data/investments.js';
import { goalSaved } from './goalProgress.js';
import { projectInvestment } from './investmentCalculator.js';
import { monthsUntil } from '../utils/dates.js';
import { formatINR, formatPercent } from '../utils/format.js';

/** Projection of a goal's reference option using the given rates. Null if the goal has no reference option. */
export function goalProjection(goal, rates, now = new Date()) {
  const option = investmentById(goal.referenceOptionId);
  const rateInfo = option ? rates[option.rateKey] : null;
  if (!option || !rateInfo) return null;
  const current = goalSaved(goal);
  const months = monthsUntil(goal.targetDate, now);
  const monthly = goal.plannedMonthly || 0;
  const { value } = projectInvestment({ existing: current, monthly, annualRate: rateInfo.rate, months });
  return { option, rate: rateInfo.rate, rateInfo, value, months, current, monthly };
}

export function explainProjectionChange(goal, rates, now = new Date()) {
  const original = goal.original;
  const now_ = goalProjection(goal, rates, now);
  if (!original || !now_) return null;

  const atOriginalRate = projectInvestment({
    existing: now_.current,
    monthly: now_.monthly,
    annualRate: original.rate,
    months: now_.months,
  }).value;

  const totalChange = now_.value - original.projectedValue;
  const rateEffect = now_.value - atOriginalRate;
  const rateMoved = Math.abs(now_.rate - original.rate) >= 0.005;

  const reasons = [];
  reasons.push(
    rateMoved
      ? `The indicative ${now_.option.name.toLowerCase()} rate moved from ${formatPercent(original.rate, 2)} to ${formatPercent(now_.rate, 2)}.`
      : `The ${now_.option.name.toLowerCase()} rate assumption is unchanged at ${formatPercent(now_.rate, 2)}.`,
  );
  reasons.push(
    goal.plannedMonthly === original.plannedMonthly
      ? 'Your planned contribution remains unchanged.'
      : `Your planned contribution changed from ${formatINR(original.plannedMonthly)} to ${formatINR(goal.plannedMonthly || 0)} a month.`,
  );
  reasons.push(goal.targetDate === original.targetDate ? 'Your target date is unchanged.' : 'You moved your target date.');
  const contributed = now_.current - (original.existing ?? 0);
  if (contributed > 0) reasons.push(`You have added ${formatINR(contributed)} since the plan was created.`);

  return {
    optionName: now_.option.name,
    originalValue: original.projectedValue,
    currentValue: now_.value,
    originalRate: original.rate,
    currentRate: now_.rate,
    rateInfo: now_.rateInfo,
    capturedAt: original.capturedAt,
    totalChange,
    rateEffect,
    otherEffect: totalChange - rateEffect,
    shortfall: Math.max(0, goal.targetAmount - now_.value),
    reasons,
  };
}
