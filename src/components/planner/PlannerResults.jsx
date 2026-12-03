function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0
  });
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

function PlannerResults({ result, onAddToGoal, onAdjustTimeline, onSaveWithoutInvestment }) {
  if (!result) return null;

  const { purpose, risk, capacity, recommendations, profile } = result;
  const target = Number(profile?.targetAmount || 0);
  const available = Number(profile?.availableAmount || 0);
  const monthly = Number(capacity?.suggestedMonthlyAmount || 0);
  const requiredMonthly = Number(capacity?.requiredMonthlyContribution || 0);
  const projectedAmount = Number(capacity?.projectedAmountAtCapacity || available);
  const gap = Number(capacity?.gapAtSelectedHorizon || 0);
  const suggestedDurationMonths = Number(capacity?.suggestedDurationMonths || 0);
  const requiredExpenseReduction = Number(capacity?.requiredExpenseReduction || 0);
  const existingCommitments = Number(capacity?.existingCommitments || 0);
  const isAlreadyFunded = target > 0 && available >= target;
  const isFeasible = isAlreadyFunded || gap <= 0;
  const displayedProjectedAmount = isAlreadyFunded ? available : projectedAmount;
  const needsLongerHorizon =
    !isAlreadyFunded &&
    gap > 0 &&
    suggestedDurationMonths > Number(profile?.durationMonths || 0);
  const monthlyExpenses = Number(profile?.expenses || 0);
  const canReduceExpenses =
    !isAlreadyFunded &&
    requiredExpenseReduction > 0 &&
    monthlyExpenses > 0 &&
    requiredExpenseReduction <= monthlyExpenses;
  const needsIncomeIncreaseOrMajorChange =
    !isAlreadyFunded &&
    gap > 0 &&
    requiredExpenseReduction > monthlyExpenses;
  const canSuggestExpenseReduction =
    !isAlreadyFunded &&
    gap > 0 &&
    requiredExpenseReduction > 0 &&
    monthlyExpenses > 0;
  const coveragePercent = target > 0
    ? Math.min((projectedAmount / target) * 100, 100)
    : 0;

  return (
    <div className="planner-results">
      <div className="planner-results-heading">
        <div className="planner-results-heading-copy">
          <span className="planner-form-eyebrow">YOUR SMARTMONEY PLAN</span>
          <h3>{profile?.planName || `My ${purpose?.name || "Financial Plan"}`}</h3>
          <p>
            Your numbers, target and timeline have been combined into a starting plan you can review before saving it to Financial Goals.
          </p>
        </div>
        <div className="planner-result-status">PLAN READY</div>
      </div>

      <div className="planner-summary-grid">
        <div className="planner-summary-card highlight">
          <span>Target amount</span>
          <strong>₹{formatCurrency(target)}</strong>
        </div>
        <div className="planner-summary-card">
          <span>Monthly surplus</span>
          <strong>₹{formatCurrency(capacity?.monthlySurplus)}</strong>
        </div>
        <div className="planner-summary-card highlight">
          <span>Affordable contribution</span>
          <strong>₹{formatCurrency(monthly)}<small>/month</small></strong>
        </div>
        <div className="planner-summary-card">
          <span>Horizon</span>
          <strong>{profile?.durationMonths || 0} months</strong>
        </div>
      </div>

      <div className="planner-plan-strip">
        <div className="planner-plan-strip-icon">{purpose?.icon}</div>
        <div>
          <span>PLANNING FOR</span>
          <strong>{purpose?.name}</strong>
          <p>{purpose?.description}</p>
        </div>
        <div className="planner-plan-strip-risk">
          <span>RISK COMFORT</span>
          <strong>{risk?.name}</strong>
        </div>
      </div>

      <div className={`planner-feasibility ${isFeasible ? "planner-feasibility-good" : "planner-feasibility-warning"}`}>
        <div className="planner-feasibility-header">
          <div>
            <span className="planner-form-eyebrow">GOAL FEASIBILITY</span>
            <h3>
              {isAlreadyFunded
                ? "Your available money already covers this target"
                : isFeasible
                  ? "Your target fits the selected timeline"
                  : "Your target needs more time or more monthly capacity"}
            </h3>
          </div>
          <span className="planner-feasibility-badge">
            {isAlreadyFunded ? "TARGET COVERED" : isFeasible ? "ON TRACK" : "ADJUST PLAN"}
          </span>
        </div>

        <div className="planner-feasibility-grid">
          <div>
            <span>Required for this timeline</span>
            <strong>₹{formatCurrency(requiredMonthly)}<small>/month</small></strong>
          </div>
          <div>
            <span>You can currently contribute</span>
            <strong>₹{formatCurrency(monthly)}<small>/month</small></strong>
          </div>
          <div>
            <span>Projected at current capacity</span>
            <strong>₹{formatCurrency(displayedProjectedAmount)}</strong>
          </div>
          <div>
            <span>Target date</span>
            <strong>{formatDate(profile?.targetDate)}</strong>
          </div>
        </div>

        <div className="planner-progress-preview">
          <div className="planner-progress-preview-top">
            <div>
              <span>PLAN COVERAGE</span>
              <strong>₹{formatCurrency(displayedProjectedAmount)} <small>of ₹{formatCurrency(target)}</small></strong>
            </div>
            <div>
              <span>HORIZON</span>
              <strong>{profile?.durationMonths || 0} months</strong>
            </div>
          </div>
          <div className="planner-progress-track">
            <div className="planner-progress-fill" style={{ width: `${coveragePercent}%` }} />
          </div>
          <p>
            {isAlreadyFunded
              ? `You already have ₹${formatCurrency(available)} available, which covers the ₹${formatCurrency(target)} target. No additional contribution is required for this goal.`
              : isFeasible
                ? `At your current capacity, the plan reaches about ₹${formatCurrency(projectedAmount)} within the selected horizon. Investment returns are not required for this projection.`
                : `At ₹${formatCurrency(monthly)}/month, about ₹${formatCurrency(gap)} would still remain at the current target date. ${existingCommitments > 0 && monthly === 0 ? `Existing goals already use about ₹${formatCurrency(existingCommitments)}/month of your surplus. ` : ""}This is a contribution-only projection; investment returns are not being used to make the goal look achievable.`}
          </p>
        </div>

        {!isAlreadyFunded && !isFeasible && (needsLongerHorizon || canSuggestExpenseReduction || needsIncomeIncreaseOrMajorChange) && (
          <div className="planner-plan-fixes">
            {needsLongerHorizon && (
              <div className="planner-timeline-suggestion">
                <div>
                  <span>SMART TIMELINE SUGGESTION</span>
                  <strong>Extend the goal to about {suggestedDurationMonths} months</strong>
                  <p>That is approximately {Math.floor(suggestedDurationMonths / 12)} years and {suggestedDurationMonths % 12} months at your current contribution capacity.</p>
                </div>
                <button type="button" onClick={() => onAdjustTimeline?.(suggestedDurationMonths)}>
                  Use Suggested Timeline →
                </button>
              </div>
            )}

            {canSuggestExpenseReduction && (
              <div className="planner-expense-suggestion">
                <div>
                  <span>MONTHLY CAPACITY OPTION</span>
                  <strong>Free up about ₹{formatCurrency(requiredExpenseReduction)} more each month</strong>
                  <p>Reducing monthly expenses by roughly this amount would create enough contribution room to reach the target within the selected horizon.</p>
                  {existingCommitments > 0 && (
                    <small>Existing goal commitments already use about ₹{formatCurrency(existingCommitments)}/month of your surplus.</small>
                  )}
                </div>
              </div>
            )}

            {needsIncomeIncreaseOrMajorChange && (
              <div className="planner-expense-suggestion planner-expense-suggestion-muted">
                <div>
                  <span>CAPACITY CHECK</span>
                  <strong>Expense reduction alone would not be enough</strong>
                  <p>The required monthly contribution is higher than your current expenses. SmartMoney needs a longer horizon, higher income, or a combination of changes.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {isFeasible && !isAlreadyFunded && (
        <div className="planner-savings-only">
          <div>
            <span className="planner-form-eyebrow">NO INVESTMENT REQUIRED</span>
            <h3>You can reach this goal through saving alone.</h3>
            <p>Based on your income, expenses, starting money and selected timeline, investment returns are not needed to reach the target.</p>
          </div>
          <button type="button" className="planner-save-without-investment" onClick={() => onSaveWithoutInvestment?.()}>
            Save as Savings Goal →
          </button>
        </div>
      )}

      {!isFeasible && (
        <div className="planner-recommendations">
          <div className="planner-recommendations-heading">
            <div>
              <span className="planner-form-eyebrow">MATCHED OPTIONS</span>
              <h3>Choose how you want to build this plan</h3>
              <p>These options are matched to your purpose, horizon and selected risk comfort.</p>
            </div>
          </div>

          {recommendations.length === 0 ? (
          <div className="planner-no-results">
            <div className="planner-no-results-icon">🔎</div>
            <h4>No close match was found.</h4>
            <p>Try a longer horizon or a different risk preference.</p>
          </div>
        ) : (
          <div className="planner-recommendation-grid">
            {recommendations.map((investment, index) => (
              <div className={`planner-recommendation-card ${index === 0 ? "planner-card-featured" : ""}`} key={investment.id}>
                <div className="planner-card-top">
                  <div className="planner-card-icon">{investment.icon}</div>
                  <span className={`planner-risk-badge ${investment.risk.toLowerCase().replace(/\s+/g, "-")}`}>
                    {investment.risk}
                  </span>
                </div>

                <div className="planner-card-content">
                  <span className="planner-card-category">{investment.category}</span>
                  <h4>{investment.name}</h4>
                  <p>{investment.description}</p>
                </div>

                <div className="planner-card-fit">
                  <span>WHY IT MAY FIT</span>
                  <p>{investment.reason}</p>
                  {investment.horizonNote && (
                    <small className="planner-card-horizon-note">{investment.horizonNote}</small>
                  )}
                </div>

                <div className="planner-card-contribution">
                  <div>
                    <span>Planned monthly</span>
                    <strong>₹{formatCurrency(monthly)}</strong>
                  </div>
                  <div>
                    <span>Minimum starting</span>
                    <strong>₹{formatCurrency(investment.minimumAmount)}</strong>
                  </div>
                </div>

                <div className="planner-card-footer">
                  <button
                    type="button"
                    className="planner-simulate-button"
                    onClick={() => onAddToGoal(investment)}
                  >
                    Select This Plan <span>→</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      )}

      <div className="planner-disclaimer">
        <strong>⚠ Planning note</strong>
        <p>
          SmartMoney's goal projection first checks your own contribution capacity and does not assume investment returns will rescue an otherwise unreachable target. Actual returns, interest rates and product conditions can vary. This is not personalised financial advice.
        </p>
      </div>
    </div>
  );
}

export default PlannerResults;
