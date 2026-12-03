// Step 1 of the planner: what can this person actually afford?
// Pure functions, no UI, no formatting.

export function monthlySurplus(income, expenses) {
  return round2((Number(income) || 0) - (Number(expenses) || 0));
}

/** Money that can be planned toward goals each month. Never negative. */
export function contributionCapacity(income, expenses) {
  return Math.max(0, monthlySurplus(income, expenses));
}

export function spendingExceedsIncome(income, expenses) {
  return (Number(expenses) || 0) > (Number(income) || 0);
}

/** Share of income left after expenses, 0-100. */
export function savingsRate(income, expenses) {
  const inc = Number(income) || 0;
  if (inc <= 0) return 0;
  return Math.max(0, (monthlySurplus(income, expenses) / inc) * 100);
}

/** Savings-only projection. Investment returns are deliberately NOT included. */
export function projectSavingsOnly({ existing, monthly, months }) {
  return (Number(existing) || 0) + (Number(monthly) || 0) * Math.max(0, months);
}

/** Monthly amount needed to hit the target with contributions alone. */
export function requiredMonthly({ target, existing, months }) {
  const remaining = target - (Number(existing) || 0);
  if (remaining <= 0) return 0;
  if (months <= 0) return Infinity;
  return remaining / months;
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}
