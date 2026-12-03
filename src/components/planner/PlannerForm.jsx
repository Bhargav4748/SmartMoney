import {
  plannerPurposes,
  plannerRiskLevels
} from "../../data/planner";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0
  });

function PlannerForm({
  income,
  setIncome,
  expenses,
  setExpenses,
  availableAmount,
  setAvailableAmount,
  purpose,
  setPurpose,
  planName,
  setPlanName,
  targetAmount,
  setTargetAmount,
  timeMode,
  setTimeMode,
  targetDate,
  setTargetDate,
  risk,
  setRisk,
  handlePlan
}) {
  const suggestedName =
    purpose === "emergency"
      ? "My Emergency Fund"
      : `${plannerPurposes.find((item) => item.id === purpose)?.name || "My"} Plan`;

  const surplus = Math.max(
    Number(income || 0) - Number(expenses || 0),
    0
  );

  return (
    <div className="planner-form">

      <div className="planner-form-intro">
        <div>
          <span className="planner-form-eyebrow">STEP 01 · MONEY</span>
          <h3>Start with your real numbers.</h3>
          <p>SmartMoney uses these figures to understand how much room your plan has each month.</p>
        </div>
        <div className="planner-step-number">01</div>
      </div>

      <div className="planner-form-section planner-first-section">
        <div className="planner-form-grid">
          <div className="planner-input-group">
            <label>Monthly Income</label>
            <div className="planner-input-wrapper">
              <span>₹</span>
              <input
                type="number"
                min="0"
                placeholder="50,000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
              />
            </div>
            <small>Your approximate monthly take-home income.</small>
          </div>

          <div className="planner-input-group">
            <label>Monthly Expenses</label>
            <div className="planner-input-wrapper">
              <span>₹</span>
              <input
                type="number"
                min="0"
                placeholder="20,000"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
              />
            </div>
            <small>Your usual monthly spending.</small>
          </div>

          <div className="planner-input-group planner-input-wide">
            <label>Money You Already Have Available</label>
            <div className="planner-input-wrapper">
              <span>₹</span>
              <input
                type="number"
                min="0"
                placeholder="30,000"
                value={availableAmount}
                onChange={(e) => setAvailableAmount(e.target.value)}
              />
            </div>
            <small>Money you could already put toward this plan.</small>
          </div>
        </div>
      </div>

      <div className="planner-form-section">
        <div className="planner-form-intro compact">
          <div>
            <span className="planner-form-eyebrow">STEP 02 · PURPOSE</span>
            <h3>What are you planning for?</h3>
            <p>Pick the closest purpose. This changes which options SmartMoney matches to you.</p>
          </div>
          <div className="planner-step-number">02</div>
        </div>

        <div className="planner-purpose-grid">
          {plannerPurposes.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`planner-purpose-option ${purpose === item.id ? "planner-purpose-selected" : ""}`}
              onClick={() => setPurpose(item.id)}
            >
              <span className="planner-option-icon">{item.icon}</span>
              <strong>{item.name}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="planner-form-section">
        <div className="planner-form-intro compact">
          <div>
            <span className="planner-form-eyebrow">STEP 03 · TARGET</span>
            <h3>Give your plan a clear destination.</h3>
            <p>A name and target amount make the plan easier to understand and track.</p>
          </div>
          <div className="planner-step-number">03</div>
        </div>

        <div className="planner-form-grid">
          <div className="planner-input-group">
            <label>Plan Name</label>
            <input
              type="text"
              placeholder={suggestedName}
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
            />
            <small>
              {purpose === "other"
                ? "Give your plan a name, or leave it blank and SmartMoney will suggest one."
                : "Optional. Leave blank to use a suggested name."}
            </small>
          </div>

          <div className="planner-input-group">
            <label>Target Amount</label>
            <div className="planner-input-wrapper">
              <span>₹</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 180000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
              />
            </div>
            <small>How much would you like to have for this plan?</small>
          </div>
        </div>
      </div>

      <div className="planner-form-section">
        <div className="planner-form-intro compact">
          <div>
            <span className="planner-form-eyebrow">STEP 04 · TIME</span>
            <h3>When will you need the money?</h3>
            <p>Use a real target date, or let SmartMoney suggest a reasonable horizon.</p>
          </div>
          <div className="planner-step-number">04</div>
        </div>

        <div className="planner-duration-grid">
          <button
            type="button"
            className={`planner-duration-option ${timeMode === "target" ? "planner-duration-selected" : ""}`}
            onClick={() => setTimeMode("target")}
          >
            <span className="planner-option-icon">📅</span>
            <strong>I have a target date</strong>
            <span>I'll tell SmartMoney exactly when I need the money.</span>
          </button>

          <button
            type="button"
            className={`planner-duration-option ${timeMode === "suggest" ? "planner-duration-selected" : ""}`}
            onClick={() => {
              setTimeMode("suggest");
              setTargetDate("");
            }}
          >
            <span className="planner-option-icon">🧭</span>
            <strong>I don't have a specific date</strong>
            <span>SmartMoney will suggest a reasonable planning horizon.</span>
          </button>
        </div>

        {timeMode === "target" && (
          <div className="planner-target-date">
            <div className="planner-input-group">
              <label>Target Date</label>
              <input
                type="date"
                value={targetDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setTargetDate(e.target.value)}
              />
              <small>The plan duration is calculated from today to this date.</small>
            </div>
          </div>
        )}

        {timeMode === "suggest" && (
          <div className="planner-smart-horizon-note">
            <span>🧭</span>
            <div>
              <strong>Smart horizon enabled</strong>
              <p>The suggested duration will be based on your purpose and financial situation instead of a fixed button like “1 year” or “5 years”.</p>
            </div>
          </div>
        )}
      </div>

      <div className="planner-form-section">
        <div className="planner-form-intro compact">
          <div>
            <span className="planner-form-eyebrow">STEP 05 · RISK</span>
            <h3>How comfortable are you with risk?</h3>
            <p>This controls which investment options are allowed into your matched list.</p>
          </div>
          <div className="planner-step-number">05</div>
        </div>

        <div className="planner-risk-grid">
          {plannerRiskLevels.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`planner-risk-option ${risk === item.id ? "planner-risk-selected" : ""}`}
              onClick={() => setRisk(item.id)}
            >
              <strong>{item.name}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="planner-money-preview">
        <div>
          <span>Monthly income</span>
          <strong>₹{money(income)}</strong>
        </div>
        <div>
          <span>Monthly expenses</span>
          <strong>₹{money(expenses)}</strong>
        </div>
        <div>
          <span>Potential surplus</span>
          <strong>₹{money(surplus)}</strong>
        </div>
      </div>

      <button type="button" className="primary-btn planner-submit-btn" onClick={handlePlan}>
        Build My Plan <span>→</span>
      </button>
    </div>
  );
}

export default PlannerForm;
