// Date helpers. Dates are stored as ISO strings ("2027-09-18") and parsed as local dates.

export function parseISO(iso) {
  if (!iso) return null;
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function startOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Number of monthly contributions available between `from` and the target date.
 * 18 Sep 2027 measured from 20 Sep 2026 counts as 12 months.
 */
export function monthsUntil(targetISO, from = new Date()) {
  const target = parseISO(targetISO);
  if (!target) return 0;
  const days = (target - startOfDay(from)) / 86400000;
  if (days <= 0) return 0;
  return Math.max(1, Math.round(days / 30.4375));
}

export function addMonths(date, months) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}

export function formatDate(dateOrISO) {
  const d = typeof dateOrISO === 'string' ? parseISO(dateOrISO) : dateOrISO;
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMonthYear(dateOrISO) {
  const d = typeof dateOrISO === 'string' ? parseISO(dateOrISO) : dateOrISO;
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

/** Whole days between two dates (b - a). */
export function daysBetween(a, b) {
  return (b - a) / 86400000;
}

/** "20 Sep 2026" for date-only strings, "20 Sep 2026, 2:30 pm" for timestamps, "unknown" otherwise. */
export function formatStamp(value) {
  if (!value) return 'unknown';
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const d = dateOnly ? parseISO(value) : new Date(value);
  if (!d || Number.isNaN(d.getTime())) return 'unknown';
  if (dateOnly) return formatDate(d);
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}
