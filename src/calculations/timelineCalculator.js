// How long does it take? Savings-only first, growth-based as a secondary scenario.

import { addMonths, startOfDay } from '../utils/dates.js';

const EPS = 1e-9;

/** Whole months needed to reach the target by contributions alone. */
export function monthsToReach({ target, existing = 0, monthly }) {
  const remaining = target - existing;
  if (remaining <= 0) return 0;
  if (!(monthly > 0)) return Infinity;
  return Math.ceil(remaining / monthly - EPS);
}

/** Months needed if the money also earns `annualRate` % a year (monthly compounding). */
export function monthsToReachWithGrowth({ target, existing = 0, monthly, annualRate, limit = 720 }) {
  if (target - existing <= 0) return 0;
  const r = annualRate / 100 / 12;
  let balance = existing;
  for (let m = 1; m <= limit; m += 1) {
    balance = balance * (1 + r) + monthly;
    if (balance >= target - 1e-6) return m;
  }
  return Infinity;
}

export function dateAfterMonths(months, from = new Date()) {
  if (!Number.isFinite(months)) return null;
  return addMonths(startOfDay(from), months);
}
