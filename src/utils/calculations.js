export function calculateInvestment({
  investmentType,
  principal,
  interestRate,
  duration
}) {
  const rate = Number(interestRate) / 100;
  const years = Number(duration);
  const amount = Number(principal);

  if (
    !amount ||
    amount <= 0 ||
    !years ||
    years <= 0
  ) {
    return null;
  }

  let futureValue;
  let investedAmount;

  // =========================
  // FIXED DEPOSIT
  // =========================

  if (investmentType === "Fixed Deposit") {
    investedAmount = amount;

    futureValue =
      amount *
      Math.pow(
        1 + rate,
        years
      );
  }

  // =========================
  // RECURRING DEPOSIT
  // =========================

  else if (investmentType === "Recurring Deposit") {
    const monthlyRate = rate / 12;
    const months = years * 12;

    investedAmount =
      amount * months;

    if (monthlyRate === 0) {
      futureValue = investedAmount;
    } else {
      futureValue =
        amount *
        (
          (
            Math.pow(
              1 + monthlyRate,
              months
            ) - 1
          ) /
          monthlyRate
        ) *
        (1 + monthlyRate);
    }
  }

  // =========================
  // OTHER INVESTMENTS
  // =========================

  else {
    investedAmount = amount;

    futureValue =
      amount *
      Math.pow(
        1 + rate,
        years
      );
  }

  const interestEarned =
    futureValue - investedAmount;

  return {
    futureValue,
    interestEarned,
    investedAmount
  };
}