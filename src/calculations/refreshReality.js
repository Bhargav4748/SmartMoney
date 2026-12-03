// Reality Refresh: after new data arrives, recalculate every goal and describe what moved.
// Feasibility (contribution-based) status is reported alongside the growth-based estimate,
// and the two are never mixed up.

import { describeGoal } from './goalProgress.js';
import { goalProjection } from './projectionChange.js';
import { STATUS } from './goalPlanner.js';
import { formatINR } from '../utils/format.js';

const PHRASE = {
  [STATUS.ACHIEVED]: 'is fully funded',
  [STATUS.ON_TRACK]: 'is on track',
  [STATUS.CLOSE]: 'needs a small adjustment',
  [STATUS.NOT_REALISTIC]: 'is not realistic yet',
};

export function recalculateGoals(goals, rates, now = new Date()) {
  return goals.map((goal) => {
    const info = describeGoal(goal, now);
    const label = PHRASE[info.status];
    if (info.completed) {
      return { id: goal.id, name: goal.name, status: info.status, value: null, delta: 0, message: `${goal.name} is complete.` };
    }

    const projection = goalProjection(goal, rates, now);
    if (!projection) {
      return { id: goal.id, name: goal.name, status: info.status, value: null, delta: 0, message: `${goal.name} ${label}. It was saved without a tracked investment, so live data does not affect it.` };
    }

    const before = goal.lastProjection ?? goal.original?.projectedValue ?? projection.value;
    const delta = projection.value - before;
    const gapBefore = Math.max(0, goal.targetAmount - before);
    const gapNow = Math.max(0, goal.targetAmount - projection.value);

    let message;
    if (Math.abs(delta) < 1) {
      message = `${goal.name} ${label}. Your estimate did not move.`;
    } else if (gapNow > gapBefore + 0.5) {
      message = `${goal.name} ${label}. Your projected gap increased by ${formatINR(gapNow - gapBefore)}.`;
    } else if (gapNow < gapBefore - 0.5) {
      message = `${goal.name} ${label}. Your projected gap narrowed by ${formatINR(gapBefore - gapNow)}.`;
    } else {
      message = `${goal.name} ${label}. Your estimate ${delta > 0 ? 'rose' : 'fell'} by ${formatINR(Math.abs(delta))}.`;
    }
    return { id: goal.id, name: goal.name, status: info.status, value: projection.value, delta, gapBefore, gapNow, message };
  });
}
