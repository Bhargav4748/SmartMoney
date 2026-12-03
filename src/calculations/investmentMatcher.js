// Investment Matcher:  user risk -> timeline cap -> minimum horizon -> eligible options.
// Risk alone never decides. A short timeline overrides a high risk appetite.

import { INVESTMENTS, LIQUIDITY_LABEL } from '../data/investments.js';
import { STATUS } from './goalPlanner.js';
import { projectInvestment, requiredMonthlyWithGrowth } from './investmentCalculator.js';
import { formatMonths } from '../utils/format.js';

const ORDER = ['low', 'moderate', 'high'];

/** Highest risk class a timeline can sensibly carry. */
export function riskCeilingForMonths(months) {
  if (months < 12) return 'low';
  if (months < 36) return 'moderate';
  return 'high';
}

export function effectiveRisk(userRisk, months) {
  const capped = Math.min(ORDER.indexOf(userRisk), ORDER.indexOf(riskCeilingForMonths(months)));
  return ORDER[Math.max(0, capped)];
}

/**
 * Only show investments once the goal is realistic on contributions alone.
 * Investment growth is never used to rescue an unrealistic goal.
 */
export function investmentGate(evaluation) {
  switch (evaluation.status) {
    case STATUS.ACHIEVED:
      return { show: false, message: 'This goal is already funded, so there is nothing to invest for.' };
    case STATUS.NOT_REALISTIC:
      return {
        show: false,
        message:
          'Investment options are hidden until the goal is realistic on savings alone. Returns cannot close a gap this size, so adjust the plan first.',
      };
    case STATUS.CLOSE:
      return {
        show: true,
        message:
          'Growth on these options might cover the small gap, but SmartMoney does not count it toward feasibility. Close the gap with savings first.',
      };
    default:
      return { show: true, message: null };
  }
}

/** Monthly amount to use when illustrating an investment option. */
export function planMonthly(evaluation) {
  return evaluation.status === STATUS.ON_TRACK ? evaluation.required : evaluation.capacity;
}

export function matchInvestments({
  riskComfort,
  months,
  existing = 0,
  monthly = 0,
  target,
  rates,
  catalogue = INVESTMENTS,
}) {
  const effective = effectiveRisk(riskComfort, months);
  const cappedByTimeline = effective !== riskComfort;

  const matches = [];
  const heldBack = [];

  for (const item of catalogue) {
    const matchesUser = item.suitableFor.includes(riskComfort);
    const matchesEffective = item.suitableFor.includes(effective);
    const longEnough = months >= item.minMonths;

    if (matchesEffective && longEnough) {
      matches.push(item);
    } else if (matchesUser || matchesEffective) {
      heldBack.push({
        investment: item,
        reason: !matchesEffective
          ? `Your ${formatMonths(months)} timeline is short for a ${item.risk}-risk option, even at your risk comfort.`
          : `Works best over ${item.horizon.toLowerCase()}. Your timeline is ${formatMonths(months)}.`,
      });
    }
  }

  const options = matches.map((item) => {
    const rateInfo = rates[item.rateKey];
    const projection = projectInvestment({ existing, monthly, annualRate: rateInfo.rate, months });
    const neededAtRate = requiredMonthlyWithGrowth({ target, existing, annualRate: rateInfo.rate, months });
    return {
      ...item,
      liquidityLabel: LIQUIDITY_LABEL[item.liquidity],
      rate: rateInfo.rate,
      rateInfo,
      source: rateInfo.source,
      lastUpdated: rateInfo.lastUpdated,
      live: Boolean(rateInfo.live),
      stale: Boolean(rateInfo.stale),
      projection,
      neededAtRate,
      why: buildReasons({ item, riskComfort, effective, months, cappedByTimeline }),
    };
  });

  // Live data influences ordering: safest class first, then highest estimated value at today's rates.
  options.sort((a, b) => ORDER.indexOf(a.risk) - ORDER.indexOf(b.risk) || b.projection.value - a.projection.value);
  for (const risk of ORDER) {
    const group = options.filter((o) => o.risk === risk);
    if (group.length > 1) {
      group[0].why.push(`At ${group[0].live ? "today's indicative" : 'the assumed'} rate of ${group[0].rate}%, it has the highest estimated value among your matched ${risk}-risk options.`);
    }
  }
  for (const option of options) {
    if (option.stale) option.why.push('Its rate data is more than a week old, so treat the estimate with extra care.');
  }

  return { effective, cappedByTimeline, matches: options, heldBack };
}

/**
 * "Compare your possible paths": savings alone, then each eligible option at its current rate.
 * Only options allowed by the user's risk comfort and timeline appear.
 */
export function buildPaths({ existing = 0, monthly = 0, months, target, matches }) {
  const savingsOnly = existing + monthly * months;
  const row = (id, label, assumption, value, extra = {}) => ({
    id,
    label,
    assumption,
    value,
    shortBy: Math.max(0, target - value),
    reaches: value >= target - 0.5,
    ...extra,
  });
  const rows = [row('save-only', 'Save only', 'No returns counted', savingsOnly, { illustrative: false })];
  for (const m of matches) {
    rows.push(
      row(m.id, m.name, `${m.rate}% a year`, m.projection.value, {
        illustrative: m.risk !== 'low',
        risk: m.risk,
        rateInfo: m.rateInfo,
        live: m.live,
      }),
    );
  }
  const best = rows.reduce((a, b) => (b.value > a.value ? b : a), rows[0]);
  return { rows, best, stillShort: !best.reaches, shortBy: best.shortBy };
}

function buildReasons({ item, riskComfort, effective, months, cappedByTimeline }) {
  const reasons = [];
  reasons.push(
    cappedByTimeline
      ? `You chose ${riskComfort} risk, but a ${formatMonths(months)} timeline is short, so the planner keeps to ${effective}-risk options.`
      : `You chose ${riskComfort} risk comfort, and this option is classed as ${item.risk} risk.`,
  );
  reasons.push(`Your ${formatMonths(months)} timeline is long enough for this option, which suits ${item.horizon.toLowerCase()}.`);
  reasons.push(`Liquidity is ${item.liquidity}, meaning ${liquidityMeaning(item.liquidity)}.`);
  return reasons;
}

function liquidityMeaning(level) {
  if (level === 'high') return 'you can usually get the money out quickly';
  if (level === 'medium') return 'access takes a little time or may cost some returns';
  return 'the money can be hard to get out early';
}
