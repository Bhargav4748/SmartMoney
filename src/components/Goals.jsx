import { useEffect, useMemo, useState } from "react";
import "../styles/goals.css";
import {
  goalTypes,
  getGoalType,
  calculateGoalProgress,
  formatGoalAmount
} from "../data/goals";

const STORAGE_KEY = "smartmoney-goals";

function parseDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "Not set";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function toDateInputValue(date) {
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addInterval(date, frequency) {
  const next = new Date(date);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  else if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

function monthlyEquivalent(plan) {
  if (!plan?.amount) return 0;
  const amount = Number(plan.amount) || 0;
  if (plan.frequency === "weekly") return amount * 52 / 12;
  if (plan.frequency === "yearly") return amount / 12;
  return amount;
}

function getNextContributionDate(goal) {
  const plan = goal?.contributionPlan;
  if (!plan?.startDate) return null;

  const history = Array.isArray(goal.contributionHistory) ? goal.contributionHistory : [];
  if (!history.length) return parseDate(plan.startDate);

  const last = [...history]
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .at(-1);

  const lastDate = parseDate(last?.date);
  return lastDate ? addInterval(lastDate, plan.frequency) : parseDate(plan.startDate);
}

function getProjectedCompletion(goal) {
  const target = Number(goal?.targetAmount) || 0;
  const saved = Number(goal?.savedAmount) || 0;
  const plan = goal?.contributionPlan;
  if (saved >= target) return goal.targetDate || toDateInputValue(new Date());
  if (!plan?.amount || !plan?.startDate) return null;

  const remaining = Math.max(target - saved, 0);
  const monthly = monthlyEquivalent(plan);
  if (monthly <= 0) return null;

  const months = Math.ceil(remaining / monthly);
  const start = parseDate(plan.startDate) || new Date();
  const projected = new Date(start);
  projected.setMonth(projected.getMonth() + months);
  return toDateInputValue(projected);
}

function Goals() {
  const [goals, setGoals] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editGoalName, setEditGoalName] = useState("");
  const [editCategory, setEditCategory] = useState("other");
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editSavedAmount, setEditSavedAmount] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");

  const [contributionGoalId, setContributionGoalId] = useState(null);
  const [contributionAmount, setContributionAmount] = useState("");
  const [contributionStartDate, setContributionStartDate] = useState("");
  const [contributionFrequency, setContributionFrequency] = useState("monthly");
  const [contributionSource, setContributionSource] = useState("Salary");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    const reload = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        setGoals(stored ? JSON.parse(stored) : []);
      } catch {
        setGoals([]);
      }
    };
    window.addEventListener("smartmoney-goals-updated", reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener("smartmoney-goals-updated", reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  const totalTarget = useMemo(
    () => goals.reduce((sum, goal) => sum + Number(goal.targetAmount || 0), 0),
    [goals]
  );

  const totalSaved = useMemo(
    () => goals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0),
    [goals]
  );

  const overallProgress = calculateGoalProgress(totalSaved, totalTarget);

  const openPlanner = () => {
    window.location.hash = "planner";
    setTimeout(() => {
      document.getElementById("planner")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const resetEdit = () => {
    setEditingGoalId(null);
    setEditGoalName("");
    setEditCategory("other");
    setEditTargetAmount("");
    setEditSavedAmount("");
    setEditTargetDate("");
  };

  const startEdit = (goal) => {
    setEditingGoalId(goal.id);
    setContributionGoalId(null);
    setEditGoalName(goal.name || "");
    setEditCategory(goal.category || "other");
    setEditTargetAmount(String(goal.targetAmount || ""));
    setEditSavedAmount(String(goal.savedAmount || ""));
    setEditTargetDate(goal.targetDate || "");
  };

  const saveEdit = (event, goalId) => {
    event.preventDefault();
    const target = Number(editTargetAmount);
    const saved = Math.min(Math.max(Number(editSavedAmount || 0), 0), target);

    if (!editGoalName.trim() || target <= 0) return;

    setGoals((current) =>
      current.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              name: editGoalName.trim(),
              category: editCategory,
              targetAmount: target,
              savedAmount: saved,
              targetDate: editTargetDate
            }
          : goal
      )
    );
    resetEdit();
  };

  const startContributionPlan = (goal) => {
    const existing = goal.contributionPlan;
    const next = getNextContributionDate(goal);

    setEditingGoalId(null);
    setContributionGoalId(goal.id);
    setContributionAmount(String(existing?.amount || ""));
    setContributionStartDate(existing?.startDate || toDateInputValue(next || new Date()));
    setContributionFrequency(existing?.frequency || "monthly");
    setContributionSource(existing?.source || "Salary");
  };

  const saveContributionPlan = (event, goalId) => {
    event.preventDefault();
    const amount = Number(contributionAmount);
    if (amount <= 0 || !contributionStartDate) return;

    setGoals((current) =>
      current.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              contributionPlan: {
                amount,
                startDate: contributionStartDate,
                frequency: contributionFrequency,
                source: contributionSource
              },
              contributionHistory: Array.isArray(goal.contributionHistory)
                ? goal.contributionHistory
                : []
            }
          : goal
      )
    );

    setContributionGoalId(null);
    setContributionAmount("");
  };

  const removeContributionPlan = (goalId) => {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === goalId
          ? { ...goal, contributionPlan: null }
          : goal
      )
    );
    setContributionGoalId(null);
  };

  const confirmContribution = (goal) => {
    const plan = goal.contributionPlan;
    const nextDate = getNextContributionDate(goal);
    if (!plan || !nextDate) return;

    const now = new Date();
    now.setHours(23, 59, 59, 999);
    if (nextDate > now) {
      alert(`The next planned contribution is ${formatDate(toDateInputValue(nextDate))}.`);
      return;
    }

    const target = Number(goal.targetAmount) || 0;
    const current = Number(goal.savedAmount) || 0;
    const remaining = Math.max(target - current, 0);
    const actual = Math.min(Number(plan.amount) || 0, remaining);
    if (actual <= 0) return;

    const contribution = {
      id: Date.now(),
      date: toDateInputValue(nextDate),
      amount: actual,
      source: plan.source || "Other",
      confirmedAt: new Date().toISOString()
    };

    const updated = Math.min(current + actual, target);

    setGoals((currentGoals) =>
      currentGoals.map((item) =>
        item.id === goal.id
          ? {
              ...item,
              savedAmount: updated,
              contributionHistory: [
                ...(Array.isArray(item.contributionHistory) ? item.contributionHistory : []),
                contribution
              ],
              contributionPlan: updated >= target ? null : item.contributionPlan
            }
          : item
      )
    );
  };

  const deleteGoal = (goalId) => {
    setGoals((current) => current.filter((goal) => goal.id !== goalId));
    if (editingGoalId === goalId) resetEdit();
    if (contributionGoalId === goalId) setContributionGoalId(null);
  };

  return (
    <section className="goals-section" id="goals">
      <div className="goals-heading">
        <p className="eyebrow">FINANCIAL GOALS</p>
        <h2>Turn your plans into progress.</h2>
        <p className="goals-description">
          SmartMoney keeps the plan you created, your actual contributions and your target in one place.
        </p>
      </div>

      <div className="goals-container">
        <div className="goals-overview">
          <div className="goals-overview-main">
            <div className="goals-overview-title-row">
              <div>
                <span className="goals-overview-label">Overall progress</span>
                <strong>{Math.round(overallProgress)}%</strong>
              </div>
              <span className="goals-overview-money">
                {formatGoalAmount(totalSaved)} / {formatGoalAmount(totalTarget)}
              </span>
            </div>
            <div className="overall-progress">
              <div className="overall-progress-fill" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>

          <div className="goals-overview-stat">
            <span>Goals</span>
            <strong>{goals.length}</strong>
          </div>

          <div className="goals-overview-stat">
            <span>Target</span>
            <strong>{formatGoalAmount(totalTarget)}</strong>
          </div>

          <button type="button" className="goals-add-button" onClick={openPlanner}>
            + Create a Goal
          </button>
        </div>

        {goals.length === 0 ? (
          <div className="goals-empty-state">
            <div className="goals-empty-icon">🎯</div>
            <h3>Build your first goal through the Planner.</h3>
            <p>
              SmartMoney Planner already asks for the information needed to build a goal. Start there instead of entering the same information twice.
            </p>
            <button type="button" className="goals-empty-button" onClick={openPlanner}>
              Open SmartMoney Planner →
            </button>
          </div>
        ) : (
          <div className="goals-grid">
            {goals.map((goal) => {
              const category = getGoalType(goal.category);
              const target = Number(goal.targetAmount) || 0;
              const saved = Number(goal.savedAmount) || 0;
              const progress = calculateGoalProgress(saved, target);
              const remaining = Math.max(target - saved, 0);
              const nextContribution = getNextContributionDate(goal);
              const projected = getProjectedCompletion(goal);
              const monthly = monthlyEquivalent(goal.contributionPlan);
              const history = Array.isArray(goal.contributionHistory) ? goal.contributionHistory : [];
              const isEditing = editingGoalId === goal.id;
              const isPlanning = contributionGoalId === goal.id;

              return (
                <article className={`goal-card ${progress >= 100 ? "goal-card-complete" : ""}`} key={goal.id}>
                  <div className="goal-card-top">
                    <div className="goal-icon">{category.icon}</div>
                    <div className="goal-card-actions">
                      <button type="button" className="goal-edit-button" onClick={() => startEdit(goal)} aria-label="Edit goal">✎</button>
                      <button type="button" className="goal-delete-button" onClick={() => deleteGoal(goal.id)} aria-label="Delete goal">×</button>
                    </div>
                  </div>

                  <div className="goal-card-title">
                    <span>{category.name}</span>
                    <h3>{goal.name}</h3>
                  </div>

                  {goal.plannerSource && (
                    <div className="goal-planner-badge">✓ Built with SmartMoney Planner</div>
                  )}

                  {isEditing ? (
                    <form className="goal-edit-container" onSubmit={(e) => saveEdit(e, goal.id)}>
                      <div className="goal-input-group">
                        <label>Goal Name</label>
                        <input value={editGoalName} onChange={(e) => setEditGoalName(e.target.value)} />
                      </div>
                      <div className="goal-input-group">
                        <label>Category</label>
                        <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
                          {goalTypes.map((item) => (
                            <option key={item.id} value={item.id}>{item.icon} {item.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="goal-input-group">
                        <label>Target Amount</label>
                        <input type="number" min="1" value={editTargetAmount} onChange={(e) => setEditTargetAmount(e.target.value)} />
                      </div>
                      <div className="goal-input-group">
                        <label>Actual Saved</label>
                        <input type="number" min="0" value={editSavedAmount} onChange={(e) => setEditSavedAmount(e.target.value)} />
                      </div>
                      <div className="goal-input-group">
                        <label>Target Date</label>
                        <input type="date" value={editTargetDate} onChange={(e) => setEditTargetDate(e.target.value)} />
                      </div>
                      <div className="goal-edit-actions">
                        <button type="button" className="goal-cancel-button" onClick={resetEdit}>Cancel</button>
                        <button type="submit" className="goal-update-button">Save Changes</button>
                      </div>
                    </form>
                  ) : isPlanning ? (
                    <form className="goal-edit-container" onSubmit={(e) => saveContributionPlan(e, goal.id)}>
                      <div className="goal-edit-heading">
                        <div>
                          <p className="goal-form-eyebrow">CONTRIBUTION PLAN</p>
                          <h3>Plan your recurring money.</h3>
                        </div>
                        <div className="goal-form-icon">💰</div>
                      </div>

                      <div className="goal-input-group">
                        <label>Contribution Amount</label>
                        <input type="number" min="1" value={contributionAmount} onChange={(e) => setContributionAmount(e.target.value)} />
                      </div>

                      <div className="goal-input-group">
                        <label>First Credit Date</label>
                        <input type="date" value={contributionStartDate} onChange={(e) => setContributionStartDate(e.target.value)} />
                      </div>

                      <div className="goal-input-group">
                        <label>Frequency</label>
                        <select value={contributionFrequency} onChange={(e) => setContributionFrequency(e.target.value)}>
                          <option value="weekly">Every Week</option>
                          <option value="monthly">Every Month</option>
                          <option value="yearly">Every Year</option>
                        </select>
                      </div>

                      <div className="goal-input-group">
                        <label>Source</label>
                        <select value={contributionSource} onChange={(e) => setContributionSource(e.target.value)}>
                          <option>Salary</option>
                          <option>RD</option>
                          <option>FD</option>
                          <option>Savings Account</option>
                          <option>Other</option>
                        </select>
                      </div>

                      <div className="goal-edit-actions">
                        <button type="button" className="goal-cancel-button" onClick={() => setContributionGoalId(null)}>Cancel</button>
                        <button type="submit" className="goal-update-button">Save Plan</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="goal-progress-header">
                        <strong>{Math.round(progress)}%</strong>
                        <span>{formatGoalAmount(saved)} of {formatGoalAmount(target)}</span>
                      </div>
                      <div className="goal-progress"><div className="goal-progress-fill" style={{ width: `${progress}%` }} /></div>

                      <div className="goal-amount-grid">
                        <div><span>Remaining</span><strong>{formatGoalAmount(remaining)}</strong></div>
                        <div><span>Target date</span><strong>{formatDate(goal.targetDate)}</strong></div>
                      </div>

                      {goal.investmentPlan && (
                        <div className="goal-investment-plan">
                          <div className="goal-investment-plan-top">
                            <span>SELECTED PLAN</span>
                            <strong>{goal.investmentPlan.name}</strong>
                          </div>
                          <div className="goal-investment-plan-meta">
                            <span>{goal.investmentPlan.risk} risk</span>
                            <span>₹{Number(goal.investmentPlan.monthlyContribution || 0).toLocaleString("en-IN")}/month</span>
                          </div>
                        </div>
                      )}

                      <div className="goal-monthly-saving">
                        <div>
                          <span>Planned contribution</span>
                          <strong>{goal.contributionPlan ? formatGoalAmount(goal.contributionPlan.amount) : "Not planned"}</strong>
                        </div>
                        <div>
                          <span>Next credit</span>
                          <strong>{nextContribution ? formatDate(toDateInputValue(nextContribution)) : "—"}</strong>
                        </div>
                      </div>

                      {goal.contributionPlan && (
                        <div className="goal-plan-status">
                          <div><span>Monthly equivalent</span><strong>{formatGoalAmount(monthly)}</strong></div>
                          <div><span>Projected completion</span><strong>{projected ? formatDate(projected) : "—"}</strong></div>
                        </div>
                      )}

                      {goal.contributionPlan && progress < 100 && (
                        <button type="button" className="goal-confirm-button" onClick={() => confirmContribution(goal)}>
                          ✓ Confirm Contribution Received
                        </button>
                      )}

                      {history.length > 0 && (
                        <div className="goal-history">
                          <div className="goal-history-heading">
                            <span>RECENT CONTRIBUTIONS</span>
                            <strong>{history.length}</strong>
                          </div>
                          {history.slice(-3).reverse().map((item) => (
                            <div className="goal-history-row" key={item.id}>
                              <span>{formatDate(item.date)}</span>
                              <strong>+{formatGoalAmount(item.amount)}</strong>
                            </div>
                          ))}
                        </div>
                      )}

                      {progress >= 100 ? (
                        <div className="goal-complete">✓ Goal completed</div>
                      ) : (
                        <div className="goal-card-actions-bottom">
                          <button type="button" className="goal-plan-button" onClick={() => startContributionPlan(goal)}>
                            {goal.contributionPlan ? "Edit Contribution Plan" : "Add Contribution Plan"}
                          </button>
                          {goal.contributionPlan && (
                            <button type="button" className="goal-remove-plan" onClick={() => removeContributionPlan(goal.id)}>
                              Remove Plan
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Goals;
