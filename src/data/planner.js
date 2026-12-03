// ============================================================
// SMARTMONEY - PLANNER DATA
// ============================================================

export const plannerPurposes = [
  { id: "emergency", name: "Emergency Fund", icon: "🛡️", description: "Build accessible money for unexpected expenses." },
  { id: "short-term", name: "Short-Term Goal", icon: "🎯", description: "Save for something you expect to need within a few years." },
  { id: "education", name: "Education", icon: "🎓", description: "Plan money for education, courses or learning expenses." },
  { id: "vehicle", name: "Vehicle", icon: "🚗", description: "Plan for a bike, scooter, car or other vehicle." },
  { id: "home", name: "Home", icon: "🏠", description: "Plan savings for a home, rental deposit or property-related goal." },
  { id: "travel", name: "Travel", icon: "✈️", description: "Build savings for a future trip or vacation." },
  { id: "business", name: "Business", icon: "💼", description: "Build capital for starting or growing a business." },
  { id: "wealth", name: "Long-Term Wealth", icon: "📈", description: "Plan for long-term financial growth and future wealth." },
  { id: "other", name: "Other", icon: "💰", description: "Plan for another financial purpose." }
];

export const plannerRiskLevels = [
  { id: "low", name: "Low", description: "Prefer stability and lower risk, even if potential returns are lower." },
  { id: "moderate", name: "Moderate", description: "Comfortable with some fluctuations for potentially higher returns." },
  { id: "high", name: "High", description: "Comfortable with significant fluctuations in pursuit of higher potential returns." }
];

export const plannerInvestmentOptions = [
  {
    id: "savings", name: "Savings Account", icon: "🏦", risk: "Low", category: "Banking",
    suitableFor: ["emergency", "short-term", "education", "vehicle", "home", "travel", "business", "wealth", "other"],
    description: "Useful when easy access to your money is important.",
    reason: "Easy access can be useful when your goal needs money to remain readily available.",
    minimumAmount: 1000, monthlyInvestment: true, lumpSum: true
  },
  {
    id: "rd", name: "Recurring Deposit", icon: "🏦", risk: "Low", category: "Banking",
    suitableFor: ["emergency", "short-term", "education", "vehicle", "travel", "business", "wealth"],
    description: "Useful for disciplined monthly saving over a defined period.",
    reason: "Regular deposits can turn a monthly saving habit into a clearly defined contribution plan.",
    minimumAmount: 500, monthlyInvestment: true, lumpSum: false
  },
  {
    id: "fd", name: "Fixed Deposit", icon: "🏦", risk: "Low", category: "Banking",
    suitableFor: ["emergency", "short-term", "education", "vehicle", "home", "travel", "business", "wealth"],
    description: "Useful when you have a lump sum and want a defined deposit period.",
    reason: "A defined deposit period can suit money you already have available and do not need immediately.",
    minimumAmount: 1000, monthlyInvestment: false, lumpSum: true
  },
  {
    id: "mutual-funds", name: "Mutual Funds", icon: "📊", risk: "Moderate", category: "Market Linked",
    suitableFor: ["education", "vehicle", "home", "business", "wealth"],
    description: "Market-linked investments that can fluctuate in value and may suit longer time horizons.",
    reason: "The longer horizon can provide more time to experience market fluctuations, while still requiring risk comfort.",
    minimumAmount: 500, monthlyInvestment: true, lumpSum: true
  },
  {
    id: "gold", name: "Gold", icon: "🪙", risk: "Moderate", category: "Market Linked",
    suitableFor: ["vehicle", "home", "business", "wealth"],
    description: "An asset whose value can fluctuate with market conditions.",
    reason: "It provides exposure to an asset whose value can move differently from traditional savings products.",
    minimumAmount: 100, monthlyInvestment: true, lumpSum: true
  },
  {
    id: "stocks", name: "Stocks", icon: "📈", risk: "High", category: "Market Linked",
    suitableFor: ["home", "business", "wealth"],
    description: "Higher-volatility market-linked investments that can experience significant price changes.",
    reason: "A longer horizon and higher risk comfort are important when considering significant market fluctuations.",
    minimumAmount: 100, monthlyInvestment: true, lumpSum: true
  }
];

export function getPlannerPurpose(purposeId) {
  return plannerPurposes.find((purpose) => purpose.id === purposeId) ||
    plannerPurposes.find((purpose) => purpose.id === "other");
}

export function getPlannerRisk(riskId) {
  return plannerRiskLevels.find((risk) => risk.id === riskId) ||
    plannerRiskLevels.find((risk) => risk.id === "low");
}

export function getPlannerInvestment(optionId) {
  return plannerInvestmentOptions.find((option) => option.id === optionId);
}
