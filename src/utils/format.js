// Formatting helpers. Amounts are always rupees; the grouping style is a display preference.

let locale = 'en-IN';

/** 'indian' -> 1,50,000 and lakh/crore.  'international' -> 150,000 and K/M. */
export function setNumberStyle(style) {
  locale = style === 'international' ? 'en-US' : 'en-IN';
}

export function formatGrouped(value) {
  return Math.round(value).toLocaleString(locale);
}

export function formatINR(value) {
  if (value === Infinity || value === -Infinity || Number.isNaN(value) || value == null) return '₹—';
  const sign = value < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(value)).toLocaleString(locale)}`;
}

function trim(n) {
  return Number(n.toFixed(2)).toString();
}

/** ₹4.1L, ₹1.25Cr, ₹850  (or ₹410K, ₹1.2M in international style) */
export function formatCompact(value) {
  if (!Number.isFinite(value)) return '₹—';
  const sign = value < 0 ? '-' : '';
  const v = Math.abs(value);
  if (locale === 'en-IN') {
    if (v >= 1e7) return `${sign}₹${trim(v / 1e7)}Cr`;
    if (v >= 1e5) return `${sign}₹${trim(v / 1e5)}L`;
  } else {
    if (v >= 1e6) return `${sign}₹${trim(v / 1e6)}M`;
    if (v >= 1e3) return `${sign}₹${trim(v / 1e3)}K`;
  }
  return `${sign}₹${Math.round(v).toLocaleString(locale)}`;
}

/** 20 -> "1 year 8 months" */
export function formatMonths(months) {
  if (!Number.isFinite(months)) return 'not reachable at this pace';
  const m = Math.max(0, Math.round(months));
  if (m === 0) return 'now';
  if (m > 600) return 'more than 50 years';
  const years = Math.floor(m / 12);
  const rest = m % 12;
  const y = years ? `${years} year${years > 1 ? 's' : ''}` : '';
  const r = rest ? `${rest} month${rest > 1 ? 's' : ''}` : '';
  return [y, r].filter(Boolean).join(' ');
}

export function formatPercent(value, digits = 1) {
  if (!Number.isFinite(value)) return '—';
  return `${Number(value.toFixed(digits))}%`;
}

/** Parse a user-typed number such as "1,50,000" */
export function parseNumber(text) {
  if (typeof text === 'number') return text;
  const cleaned = String(text ?? '').replace(/[^0-9.]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}
