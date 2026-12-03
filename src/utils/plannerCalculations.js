// ============================================================
// SMARTMONEY - PLANNER CALCULATIONS
// ============================================================

import {
  plannerInvestmentOptions,
  getPlannerPurpose,
  getPlannerRisk
} from "../data/planner";

const riskOrder = { low: 1, moderate: 2, high: 3 };

function getInvestmentRiskId(risk) {
  if (risk === "Low") return "low";
  if (risk === "Moderate") return "moderate";
  return "high";
}

function matchesRisk(investmentRisk, userRisk) {
  const investmentLevel = riskOrder[getInvestmentRiskId(investmentRisk)] || 1;
  const selectedLevel = riskOrder[userRisk] || 1;

  // Risk is a hard filter. Never show a lower/higher risk product just
  // because it happens to fit the purpose better.
  return investmentLevel === selectedLevel;
}

function getRiskMatchScore(investmentRisk, userRisk) {
  const investmentLevel = riskOrder[getInvestmentRiskId(investmentRisk)] || 1;
  const selectedLevel = riskOrder[userRisk] || 1;

  if (investmentLevel === selectedLevel) return 8;
  if (investmentLevel < selectedLevel) return 3;
  return -10;
}

function getDurationScore(investment, durationMonths) {
  if (investment.category !== "Market Linked") return 3;
  if (durationMonths >= 60) return 5;
  if (durationMonths >= 36) return 3;
  return -1;
}

function getExistingMonthlyCommitments() {
  try {
    const stored = localStorage.getItem("smartmoney-goals");
    const goals = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(goals)) return 0;

    return goals.reduce((total, goal) => {
      const plan = goal?.contributionPlan;
      if (!plan?.amount) return total;
      const amount = Number(plan.amount) || 0;
      if (plan.frequency === "weekly") return total + amount * 52 / 12;
      if (plan.frequency === "yearly") return total + amount / 12;
      return total + amount;
    }, 0);
  } catch {
    return 0;
  }
}

function scoreInvestment(investment, profile) {
  let score = 0;

  if (investment.suitableFor.includes(profile.purpose)) score += 5;
  score += getRiskMatchScore(investment.risk, profile.risk);
  score += getDurationScore(investment, profile.durationMonths);

  if (profile.purpose === "emergency" && investment.id === "savings") score += 5;
  if (profile.purpose === "emergency" && investment.id === "rd") score += 3;
  if (profile.purpose === "wealth" && investment.category === "Market Linked") score += 3;
  if (profile.targetAmount > 0 && investment.monthlyInvestment) score += 1;

  return score;
}

export function generatePlannerRecommendations(profile) {
  if (!profile) return [];

  const purpose = profile.purpose || "other";
  const risk = profile.risk || "low";
  const durationMonths = Number(profile.durationMonths || profile.duration * 12) || 0;

  const matches = plannerInvestmentOptions
    .filter((investment) =>
      investment.suitableFor.includes(purpose) &&
      matchesRisk(investment.risk, risk)
    )
    .map((investment) => ({
      ...investment,
      score: scoreInvestment(investment, { ...profile, purpose, risk, durationMonths }),
      horizonNote:
        investment.category === "Market Linked" && durationMonths < 36
          ? "Your selected horizon is short for a market-linked option, so value fluctuations may matter more."
          : null
    }));

  // If the selected purpose has no risk-compatible option, show risk-compatible
  // alternatives from the full investment set instead of leaving the user stuck.
  const fallback = matches.length > 0
    ? matches
    : plannerInvestmentOptions
        .filter((investment) => matchesRisk(investment.risk, risk))
        .map((investment) => ({
          ...investment,
          score: scoreInvestment(investment, { ...profile, purpose, risk, durationMonths }) - 5,
          horizonNote:
            investment.category === "Market Linked" && durationMonths < 36
              ? "Your selected horizon is short for a market-linked option, so value fluctuations may matter more."
              : null
        }));

  return fallback.sort((a, b) => b.score - a.score);
}

export function calculateMonthlySurplus(income, expenses) {
  return Math.max((Number(income) || 0) - (Number(expenses) || 0), 0);
}

export function calculateSuggestedMonthlyAmount(income, expenses, existingCommitments = 0) {
  const surplus = calculateMonthlySurplus(income, expenses);
  return Math.max(surplus - (Number(existingCommitments) || 0), 0);
}

export function calculatePlanningCapacity(profile) {
  if (!profile) {
    return {
      monthlySurplus: 0,
      basePlanningCapacity: 0,
      existingCommitments: 0,
      availablePlanningCapacity: 0,
      suggestedMonthlyAmount: 0,
      requiredMonthlyContribution: 0,
      projectedAmountAtCapacity: 0,
      gapAtSelectedHorizon: 0,
      suggestedDurationMonths: null,
      requiredExpenseReduction: 0,
      targetAlreadyCovered: false,
      targetReachableBySaving: false
    };
  }

  const monthlySurplus = calculateMonthlySurplus(profile.income, profile.expenses);
  const basePlanningCapacity = monthlySurplus;
  // The planner works from the numbers the user enters for this plan.
  // Existing goal contributions are intentionally not subtracted here: doing
  // that made a fresh plan depend on stale/local goal history and could turn
  // a clearly affordable goal into a false "₹0 capacity" result.
  const existingCommitments = 0;
  const availablePlanningCapacity = basePlanningCapacity;
  const durationMonths = Math.max(Number(profile.durationMonths) || 1, 1);
  const targetAmount = Number(profile.targetAmount) || 0;
  const availableAmount = Number(profile.availableAmount) || 0;
  const remainingTarget = Math.max(targetAmount - availableAmount, 0);
  const requiredMonthlyContribution = remainingTarget > 0
    ? remainingTarget / durationMonths
    : 0;
  const suggestedMonthlyAmount = remainingTarget > 0
    ? Math.min(requiredMonthlyContribution, availablePlanningCapacity)
    : 0;
  // Keep the real projection uncapped. Capping this at the target makes the
  // planner look feasible even when the user's capacity would overshoot it.
  const projectedAmountAtCapacity =
    availableAmount + availablePlanningCapacity * durationMonths;
  const gapAtSelectedHorizon = Math.max(targetAmount - projectedAmountAtCapacity, 0);
  const rawSuggestedDurationMonths =
    remainingTarget > 0 && availablePlanningCapacity > 0
      ? Math.ceil(remainingTarget / availablePlanningCapacity)
      : null;

  // A timeline suggestion should be practical. Extremely long results are
  // not useful as a one-click recommendation (for example, 1,900+ months).
  const suggestedDurationMonths =
    rawSuggestedDurationMonths && rawSuggestedDurationMonths <= 120
      ? rawSuggestedDurationMonths
      : null;

  // If there is no free monthly capacity, calculate how much monthly room
  // would need to be created to hit the target within the chosen horizon.
  const requiredExpenseReduction =
    remainingTarget > 0
      ? Math.max(requiredMonthlyContribution - availablePlanningCapacity, 0)
      : 0;

  return {
    monthlySurplus,
    basePlanningCapacity,
    existingCommitments,
    availablePlanningCapacity,
    suggestedMonthlyAmount,
    requiredMonthlyContribution,
    projectedAmountAtCapacity,
    gapAtSelectedHorizon,
    suggestedDurationMonths,
    requiredExpenseReduction,
    targetAlreadyCovered: targetAmount > 0 && availableAmount >= targetAmount,
    targetReachableBySaving: targetAmount > 0 && projectedAmountAtCapacity >= targetAmount
  };
}

export function getSuggestedTargetAmount(profile) {
  const expenses = Number(profile?.expenses) || 0;
  const surplus = calculateMonthlySurplus(profile?.income, profile?.expenses);
  const available = Number(profile?.availableAmount) || 0;
  const months = Number(profile?.durationMonths) || 12;

  if (Number(profile?.targetAmount) > 0) return Number(profile.targetAmount);
  if (profile?.purpose === "emergency") return Math.max(expenses * 6, available);
  return Math.max(Math.round(surplus * 0.5 * months), available);
}

export function buildPlannerResult(profile) {
  if (!profile) return null;

  const targetAmount = getSuggestedTargetAmount(profile);
  const completeProfile = {
    ...profile,
    targetAmount,
    durationMonths: Number(profile.durationMonths) || Math.max(Number(profile.duration || 1) * 12, 1)
  };

  const purpose = getPlannerPurpose(completeProfile.purpose);
  const risk = getPlannerRisk(completeProfile.risk);
  const recommendations = generatePlannerRecommendations(completeProfile);
  const capacity = calculatePlanningCapacity(completeProfile);

  return {
    profile: completeProfile,
    purpose,
    risk,
    capacity,
    recommendations
  };
}
