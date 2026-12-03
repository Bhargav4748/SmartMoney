// Growth maths. These produce ILLUSTRATIVE estimates only; returns are never guaranteed.

const monthlyRate = (annualPercent) => annualPercent / 100 / 12;

/** Value of a one-time amount after `months`, compounded monthly. */
export function futureValueLumpSum(principal, annualRate, months) {
  const r = monthlyRate(annualRate);
  return principal * Math.pow(1 + r, months);
}

/** Value of equal monthly investments made at the end of each month (standard SIP formula). */
export function futureValueSIP(monthly, annualRate, months) {
  const r = monthlyRate(annualRate);
  if (r === 0) return monthly * months;
  return monthly * ((Math.pow(1 + r, months) - 1) / r);
}

/** Lump sum already saved plus monthly contributions. */
export function projectInvestment({ existing = 0, monthly = 0, annualRate = 0, months = 0 }) {
  const invested = existing + monthly * months;
  const value = futureValueLumpSum(existing, annualRate, months) + futureValueSIP(monthly, annualRate, months);
  return { invested, value, growth: value - invested };
}

/** Monthly amount needed to reach `target` when the money earns `annualRate`. */
export function requiredMonthlyWithGrowth({ target, existing = 0, annualRate, months }) {
  if (months <= 0) return Infinity;
  const grownExisting = futureValueLumpSum(existing, annualRate, months);
  const remaining = target - grownExisting;
  if (remaining <= 0) return 0;
  const factor = futureValueSIP(1, annualRate, months);
  return remaining / factor;
}

/** Year-by-year (or month-by-month) series for charts. */
export function growthSeries({ existing = 0, monthly = 0, annualRate = 0, months = 0, step = 1 }) {
  const points = [];
  for (let m = 0; m <= months; m += step) {
    const { invested, value } = projectInvestment({ existing, monthly, annualRate, months: m });
    points.push({ month: m, invested, value });
  }
  const last = points[points.length - 1];
  if (last && last.month !== months) {
    const { invested, value } = projectInvestment({ existing, monthly, annualRate, months });
    points.push({ month: months, invested, value });
  }
  return points;
}
