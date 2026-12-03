export const GOAL_CATEGORIES = [
  { id: 'vehicle', label: 'Vehicle', icon: '🚗' },
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'travel', label: 'Travel', icon: '✈️' },
  { id: 'emergency', label: 'Emergency fund', icon: '🛡️' },
  { id: 'electronics', label: 'Electronics', icon: '💻' },
  { id: 'other', label: 'Something else', icon: '🎯' },
];

export const RISK_LEVELS = [
  { id: 'low', label: 'Low', hint: 'I want my money to be safe, even if it grows slowly.' },
  { id: 'moderate', label: 'Moderate', hint: 'I can accept some ups and downs for better growth.' },
  { id: 'high', label: 'High', hint: 'I can handle big swings if the long-term upside is higher.' },
];

export function categoryById(id) {
  return GOAL_CATEGORIES.find((c) => c.id === id) || GOAL_CATEGORIES[GOAL_CATEGORIES.length - 1];
}
