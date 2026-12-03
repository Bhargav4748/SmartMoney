// Standalone calculators used on the Calculator page. Each returns plain numbers.

import { futureValueLumpSum, futureValueSIP, projectInvestment, requiredMonthlyWithGrowth } from './investmentCalculator.js';

export function sip({ monthly, annualRate, years }) {
  const months = Math.round(years * 12);
  const invested = monthly * months;
  const value = futureValueSIP(monthly, annualRate, months);
  return { invested, value, growth: value - invested, months };
}

/** Bank-style recurring deposit: quarterly compounding. */
export function rd({ monthly, annualRate, years }) {
  const months = Math.round(years * 12);
  const invested = monthly * months;
  if (annualRate === 0) return { invested, value: invested, growth: 0, months };
  const i = annualRate / 400; // quarterly rate
  const n = months / 3; // quarters
  const value = (monthly * (Math.pow(1 + i, n) - 1)) / (1 - Math.pow(1 + i, -1 / 3));
  return { invested, value, growth: value - invested, months };
}

/** Bank-style fixed deposit: quarterly compounding. */
export function fd({ principal, annualRate, years }) {
  const value = principal * Math.pow(1 + annualRate / 400, 4 * years);
  return { invested: principal, value, growth: value - principal, months: Math.round(years * 12) };
}

export function compoundInterest({ principal, annualRate, years, timesPerYear = 12 }) {
  const value = principal * Math.pow(1 + annualRate / 100 / timesPerYear, timesPerYear * years);
  return { invested: principal, value, growth: value - principal, months: Math.round(years * 12) };
}

export function simpleInterest({ principal, annualRate, years }) {
  const growth = (principal * annualRate * years) / 100;
  return { invested: principal, value: principal + growth, growth, months: Math.round(years * 12) };
}

export function emi({ principal, annualRate, years }) {
  const n = Math.round(years * 12);
  const r = annualRate / 100 / 12;
  const payment = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPaid = payment * n;
  return { payment, totalPaid, totalInterest: totalPaid - principal, months: n };
}

/** Goal calculator: what must I save each month? Shows both the plain and the growth-assisted answer. */
export function goalCalculator({ target, existing, annualRate, years }) {
  const months = Math.round(years * 12);
  const plain = Math.max(0, (target - existing) / months);
  const withGrowth = requiredMonthlyWithGrowth({ target, existing, annualRate, months });
  return { months, plain, withGrowth, difference: plain - withGrowth };
}

/** Lump sum + monthly amount, compounded monthly. */
export function investmentGrowth({ lumpSum, monthly, annualRate, years }) {
  const months = Math.round(years * 12);
  return { ...projectInvestment({ existing: lumpSum, monthly, annualRate, months }), months };
}

export { futureValueLumpSum };
