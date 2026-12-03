import { useState } from "react";
import PlannerForm from "./PlannerForm";
import PlannerResults from "./PlannerResults";
import { buildPlannerResult } from "../../utils/plannerCalculations";

const STORAGE_KEY = "smartmoney-goals";

const suggestedMonths = {
  emergency: 6,
  "short-term": 24,
  education: 48,
  vehicle: 36,
  home: 60,
  travel: 12,
  business: 36,
  wealth: 120,
  other: 36
};

function monthsBetweenToday(targetDate) {
  if (!targetDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${targetDate}T00:00:00`);
  if (Number.isNaN(target.getTime()) || target <= today) return null;
  return Math.max(
    1,
    Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30.4375))
  );
}

function dateAfterMonths(months) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setMonth(date.getMonth() + Math.max(Number(months) || 1, 1));
  return date.toISOString().split("T")[0];
}

function formatDate(value) {
  if (!value) return "Not specified";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0
  });
}

function getCategoryFromPurpose(purpose) {
  return purpose || "other";
}

function InvestmentPlanner() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [availableAmount, setAvailableAmount] = useState("");

  const [purpose, setPurpose] = useState("emergency");
  const [planName, setPlanName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");

  const [timeMode, setTimeMode] = useState("suggest");
  const [targetDate, setTargetDate] = useState("");
  const [risk, setRisk] = useState("low");

  const [plan, setPlan] = useState(null);
  const [selectedInvestment, setSelectedInvestment] = useState(null);
  const [goalCreated, setGoalCreated] = useState(false);
  const [formError, setFormError] = useState("");

  const handlePlan = () => {
    const monthlyIncome = Number(income) || 0;
    const monthlyExpenses = Number(expenses) || 0;
    const currentAvailable = Number(availableAmount) || 0;
    const enteredTarget = Number(targetAmount) || 0;

    if (monthlyIncome <= 0) {
      setFormError("Please enter your monthly income.");
      return;
    }

    if (monthlyExpenses < 0 || monthlyExpenses > monthlyIncome) {
      setFormError("Monthly expenses cannot be higher than your income.");
      return;
    }

    let durationMonths;
    let resolvedTargetDate = targetDate || null;

    if (timeMode === "target") {
      durationMonths = monthsBetweenToday(targetDate);
      if (!durationMonths) {
        setFormError("Please choose a valid future target date.");
        return;
      }
    } else {
      durationMonths = suggestedMonths[purpose] || suggestedMonths.other;
      resolvedTargetDate = dateAfterMonths(durationMonths);
    }

    const planningProfile = {
      income: monthlyIncome,
      expenses: monthlyExpenses,
      availableAmount: currentAvailable,
      purpose,
      duration: Math.max(1, Math.ceil(durationMonths / 12)),
      durationMonths,
      risk,
      planName: planName.trim(),
      targetAmount: enteredTarget,
      timeMode,
      targetDate: resolvedTargetDate
    };

    const generatedPlan = buildPlannerResult(planningProfile);
    setPlan(generatedPlan);
    setSelectedInvestment(null);
    setGoalCreated(false);
    setFormError("");
  };

  const handleAdjustTimeline = (months) => {
    const suggestedMonths = Math.max(Number(months) || 1, 1);
    const suggestedDate = dateAfterMonths(suggestedMonths);

    setTimeMode("target");
    setTargetDate(suggestedDate);

    const currentProfile = plan?.profile;
    if (!currentProfile) return;

    const updatedProfile = {
      ...currentProfile,
      durationMonths: suggestedMonths,
      duration: Math.max(1, Math.ceil(suggestedMonths / 12)),
      targetDate: suggestedDate,
      timeMode: "target"
    };

    setPlan(buildPlannerResult(updatedProfile));
    setSelectedInvestment(null);
    setGoalCreated(false);
  };

  const handleAddToGoal = (investment) => {
    setSelectedInvestment(investment);
    setGoalCreated(false);
  };

  const saveGoal = (investment = null) => {
    if (!plan) return;

    const target = Number(plan.profile.targetAmount || 0);
    const available = Number(plan.profile.availableAmount || 0);
    const monthlyContribution = Number(plan.capacity.suggestedMonthlyAmount || 0);

    if (target <= 0) {
      setFormError("Please provide a valid target amount before saving this goal.");
      return;
    }

    if (target > available && monthlyContribution <= 0) {
      setFormError("There is currently no monthly saving capacity for this goal. Try reducing expenses, increasing income, or extending the timeline.");
      return;
    }

    let existingGoals = [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      existingGoals = Array.isArray(parsed) ? parsed : [];
    } catch {
      existingGoals = [];
    }

    const goalName =
      plan.profile.planName?.trim() ||
      (plan.purpose?.name ? `My ${plan.purpose.name}` : "My SmartMoney Plan");

    const startingAmount = Math.min(Math.max(available, 0), target);
    const remainingAfterStartingAmount = Math.max(target - startingAmount, 0);

    const newGoal = {
      id: Date.now(),
      name: goalName,
      category: getCategoryFromPurpose(plan.profile.purpose),
      targetAmount: target,
      savedAmount: startingAmount,
      startingAmount,
      targetDate: plan.profile.targetDate || "",
      plannerSource: "SmartMoney Planner",
      investmentPlan: investment ? {
        id: investment.id,
        name: investment.name,
        risk: investment.risk,
        category: investment.category,
        description: investment.description,
        monthlyContribution,
        durationMonths: plan.profile.durationMonths,
        timeMode: plan.profile.timeMode,
        targetDate: plan.profile.targetDate || null
      } : null,
      contributionPlan: monthlyContribution > 0 && remainingAfterStartingAmount > 0
        ? {
            amount: monthlyContribution,
            startDate: new Date().toISOString().split("T")[0],
            frequency: "monthly",
            source: "SmartMoney Planner"
          }
        : null,
      contributionHistory: []
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify([...existingGoals, newGoal]));
    window.dispatchEvent(new Event("smartmoney-goals-updated"));
    setGoalCreated(true);

    setTimeout(() => {
      window.location.hash = "goals";
      document.getElementById("goals")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 300);
  };

  const handleConfirmAddToGoal = () => {
    if (!selectedInvestment || !plan) return;
    saveGoal(selectedInvestment);
  };

  const handleSaveWithoutInvestment = () => {
    if (!plan) return;
    setSelectedInvestment(null);
    saveGoal(null);
  };

  /* legacy implementation replaced by saveGoal */
  const handleChangePlan = () => {
    setSelectedInvestment(null);
    setGoalCreated(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="planner-section" id="planner">
      <div className="section-heading">
        <div className="eyebrow">SMARTMONEY PLANNER</div>
        <h2>Plan where your money could go.</h2>
        <p className="planner-description">
          Turn your income, target and timeline into a practical plan, then carry that plan directly into Financial Goals.
        </p>
      </div>

      <div className="planner-container">
        {formError && (
          <div className="planner-form-error" role="alert">
            <span>!</span>
            {formError}
          </div>
        )}

        <PlannerForm
          income={income}
          setIncome={setIncome}
          expenses={expenses}
          setExpenses={setExpenses}
          availableAmount={availableAmount}
          setAvailableAmount={setAvailableAmount}
          purpose={purpose}
          setPurpose={setPurpose}
          planName={planName}
          setPlanName={setPlanName}
          targetAmount={targetAmount}
          setTargetAmount={setTargetAmount}
          timeMode={timeMode}
          setTimeMode={setTimeMode}
          targetDate={targetDate}
          setTargetDate={setTargetDate}
          risk={risk}
          setRisk={setRisk}
          handlePlan={handlePlan}
        />

        {plan && (
          <PlannerResults
            result={plan}
            onAddToGoal={handleAddToGoal}
            onAdjustTimeline={handleAdjustTimeline}
            onSaveWithoutInvestment={handleSaveWithoutInvestment}
          />
        )}

        {selectedInvestment && (
          <div className="planner-goal-confirmation">
            <div className="planner-goal-confirmation-icon">🎯</div>

            <div className="planner-goal-confirmation-content">
              <span>READY FOR FINANCIAL GOALS</span>
              <h3>{plan.profile.planName || `My ${plan.purpose.name}`}</h3>
              <p>
                Review the plan once, then save it directly to Financial Goals. You do not need to create the same goal again.
              </p>

              <div className="planner-selected-investment">
                <div className="planner-selected-investment-main">
                  <div className="planner-card-icon">{selectedInvestment.icon}</div>
                  <div>
                    <span>SELECTED INVESTMENT</span>
                    <strong>{selectedInvestment.name}</strong>
                    <small>{selectedInvestment.category} · {selectedInvestment.risk} risk</small>
                  </div>
                </div>
              </div>

              <div className="planner-goal-confirmation-details">
                <div><span>Target</span><strong>₹{formatMoney(plan.profile.targetAmount)}</strong></div>
                <div><span>Starting money</span><strong>₹{formatMoney(plan.profile.availableAmount)}</strong></div>
                <div><span>Monthly contribution</span><strong>₹{formatMoney(plan.capacity.suggestedMonthlyAmount)}</strong></div>
                <div><span>Horizon</span><strong>{plan.profile.durationMonths} months</strong></div>
              </div>

              <div className="planner-goal-target-date">
                <span>Target date</span>
                <strong>{formatDate(plan.profile.targetDate)}</strong>
              </div>

              {goalCreated && (
                <div className="planner-goal-success">
                  <strong>✓ Goal added successfully</strong>
                  <span>Your plan is now available in Financial Goals.</span>
                </div>
              )}

              <div className="planner-goal-confirmation-actions">
                {!goalCreated && (
                  <button type="button" className="primary-btn" onClick={handleConfirmAddToGoal}>
                    Add to Financial Goals →
                  </button>
                )}
                <button type="button" className="planner-secondary-btn" onClick={handleChangePlan}>
                  Choose Another Option
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default InvestmentPlanner;
