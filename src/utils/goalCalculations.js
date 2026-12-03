// ============================================================
// SMARTMONEY - GOAL CALCULATIONS
// ============================================================

// ------------------------------------------------------------
// GET REMAINING GOAL AMOUNT
// ------------------------------------------------------------

export function calculateRemainingAmount(
  targetAmount,
  currentAmount
) {
  const target = Number(targetAmount) || 0;
  const current = Number(currentAmount) || 0;

  return Math.max(target - current, 0);
}


// ------------------------------------------------------------
// CALCULATE MONTHLY CONTRIBUTION NEEDED
// ------------------------------------------------------------

export function calculateRequiredMonthlyContribution(
  targetAmount,
  currentAmount,
  months
) {
  const remaining = calculateRemainingAmount(
    targetAmount,
    currentAmount
  );

  const duration = Number(months) || 0;

  if (remaining <= 0) {
    return 0;
  }

  if (duration <= 0) {
    return remaining;
  }

  return remaining / duration;
}


// ------------------------------------------------------------
// FUTURE VALUE OF MONTHLY CONTRIBUTIONS
// ------------------------------------------------------------

export function calculateMonthlyInvestmentFutureValue(
  monthlyAmount,
  annualRate,
  months
) {
  const monthly = Number(monthlyAmount) || 0;
  const rate = Number(annualRate) / 100;
  const duration = Number(months) || 0;

  if (
    monthly <= 0 ||
    duration <= 0
  ) {
    return 0;
  }

  const monthlyRate = rate / 12;

  // No interest
  if (monthlyRate === 0) {
    return monthly * duration;
  }

  return (
    monthly *
    (
      (Math.pow(
        1 + monthlyRate,
        duration
      ) - 1) /
      monthlyRate
    )
  ) *
    (1 + monthlyRate);
}


// ------------------------------------------------------------
// REQUIRED MONTHLY INVESTMENT FOR TARGET
// ------------------------------------------------------------

export function calculateRequiredMonthlyInvestment(
  targetAmount,
  annualRate,
  months
) {
  const target = Number(targetAmount) || 0;
  const rate = Number(annualRate) / 100;
  const duration = Number(months) || 0;

  if (
    target <= 0 ||
    duration <= 0
  ) {
    return 0;
  }

  const monthlyRate = rate / 12;

  // No interest
  if (monthlyRate === 0) {
    return target / duration;
  }

  const factor =
    (
      (Math.pow(
        1 + monthlyRate,
        duration
      ) - 1
    ) /
      monthlyRate
    ) *
    (1 + monthlyRate);

  if (factor <= 0) {
    return target / duration;
  }

  return target / factor;
}


// ------------------------------------------------------------
// CALCULATE REQUIRED LUMP SUM
// ------------------------------------------------------------

export function calculateRequiredLumpSum(
  targetAmount,
  annualRate,
  years
) {
  const target = Number(targetAmount) || 0;
  const rate = Number(annualRate) / 100;
  const duration = Number(years) || 0;

  if (
    target <= 0 ||
    duration <= 0
  ) {
    return 0;
  }

  return (
    target /
    Math.pow(
      1 + rate,
      duration
    )
  );
}


// ------------------------------------------------------------
// CALCULATE MONTHS REQUIRED
// ------------------------------------------------------------

export function calculateMonthsRequired(
  targetAmount,
  currentAmount,
  monthlyContribution
) {
  const remaining = calculateRemainingAmount(
    targetAmount,
    currentAmount
  );

  const monthly = Number(monthlyContribution) || 0;

  if (remaining <= 0) {
    return 0;
  }

  if (monthly <= 0) {
    return null;
  }

  return Math.ceil(
    remaining / monthly
  );
}


// ------------------------------------------------------------
// CALCULATE GOAL PROJECTION
// ------------------------------------------------------------

export function calculateGoalProjection({
  targetAmount,
  currentAmount,
  monthlyContribution,
  annualRate = 0,
  months
}) {
  const target = Number(targetAmount) || 0;
  const current = Number(currentAmount) || 0;
  const monthly = Number(monthlyContribution) || 0;
  const duration = Number(months) || 0;

  const remaining = calculateRemainingAmount(
    target,
    current
  );

  if (remaining <= 0) {
    return {
      targetAmount: target,
      currentAmount: current,
      remainingAmount: 0,
      projectedValue: current,
      shortfall: 0,
      surplus: Math.max(current - target, 0),
      goalReached: true
    };
  }

  if (
    monthly <= 0 ||
    duration <= 0
  ) {
    return {
      targetAmount: target,
      currentAmount: current,
      remainingAmount: remaining,
      projectedValue: current,
      shortfall: remaining,
      surplus: 0,
      goalReached: false
    };
  }

  const projectedContribution =
    calculateMonthlyInvestmentFutureValue(
      monthly,
      annualRate,
      duration
    );

  const projectedValue =
    current + projectedContribution;

  const shortfall = Math.max(
    target - projectedValue,
    0
  );

  const surplus = Math.max(
    projectedValue - target,
    0
  );

  return {
    targetAmount: target,
    currentAmount: current,
    remainingAmount: remaining,
    projectedValue,
    shortfall,
    surplus,
    goalReached: projectedValue >= target
  };
}