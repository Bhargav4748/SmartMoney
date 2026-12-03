// DATA LAYER
//
//   external feed -> fetch -> validate / normalise -> snapshot -> SmartMoney engine -> UI
//
// The UI and the calculators NEVER read raw API responses. Everything passes through
// normalizeFeed(), which drops bad values, records a warning for each, and falls back to the
// default assumptions for anything missing.
//
// Feed shape (JSON):
//   {
//     "rates":  { "fd": { "rate": 6.9, "low": 6.5, "high": 7.25, "source": "...", "lastUpdated": "2026-09-20T14:30:00+05:30" }, ... },
//     "market": { "gold":  { "value": 100000, "changePct": 0.8, "unit": "per 10 g", "source": "...", "lastUpdated": "..." },
//                 "nifty": { "value": 25000,  "changePct": 0.4, "source": "...", "lastUpdated": "..." } }
//   }
// Rate keys: savings, rd, fd, govtSavings, debtFund, gold, hybrid, equityFund, stocks.

import { DEFAULT_RATES } from '../data/rates.js';
import { MARKET_ITEMS, RATE_MAX, STALE_AFTER_DAYS } from '../data/market.js';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

function parseStamp(value) {
  if (typeof value !== 'string' || !value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const DEFAULT_SNAPSHOT = {
  rates: DEFAULT_RATES,
  market: { gold: null, nifty: null },
  fetchedAt: null,
  live: false,
  warnings: [],
  error: null,
};

export function getFeedUrl() {
  const env = import.meta.env || {};
  return env.VITE_RATES_URL || '';
}

function checkStamp(value, key, now, warnings) {
  const stamp = parseStamp(value);
  if (!stamp) {
    warnings.push(`${key} has no valid update time.`);
    return { lastUpdated: 'unknown', stale: true };
  }
  if (stamp - now > 86400000) {
    warnings.push(`${key} has an update time in the future, so it is treated as unknown.`);
    return { lastUpdated: 'unknown', stale: true };
  }
  const stale = (now - stamp) / 86400000 > STALE_AFTER_DAYS;
  if (stale) warnings.push(`${key} data is more than ${STALE_AFTER_DAYS} days old.`);
  return { lastUpdated: value, stale };
}

const cleanSource = (s) => (typeof s === 'string' && s.trim() ? s.trim() : 'External feed');

export function normalizeFeed(raw, { now = new Date() } = {}) {
  const warnings = [];
  const input = raw && typeof raw === 'object' ? raw : {};
  const rateBlock = input.rates && typeof input.rates === 'object' ? input.rates : input;
  const rates = { ...DEFAULT_RATES };
  let accepted = 0;

  for (const key of Object.keys(DEFAULT_RATES)) {
    const item = rateBlock[key];
    if (item === undefined) continue;
    if (!item || !isNum(item.rate) || item.rate < 0 || item.rate > RATE_MAX) {
      warnings.push(`Ignored ${key}: the rate is missing or outside 0-${RATE_MAX}%.`);
      continue;
    }
    let { low, high } = item;
    if (low !== undefined || high !== undefined) {
      const ok = isNum(low) && isNum(high) && low >= 0 && high <= RATE_MAX && low <= high && item.rate >= low - 1e-9 && item.rate <= high + 1e-9;
      if (!ok) {
        warnings.push(`Ignored the range for ${key}: it does not contain the rate or is out of bounds.`);
        low = undefined;
        high = undefined;
      }
    }
    const { lastUpdated, stale } = checkStamp(item.lastUpdated, key, now, warnings);
    rates[key] = { rate: item.rate, low, high, source: cleanSource(item.source), lastUpdated, live: true, type: 'indicative', stale };
    accepted += 1;
  }

  const market = { gold: null, nifty: null };
  const marketBlock = input.market && typeof input.market === 'object' ? input.market : {};
  for (const key of Object.keys(MARKET_ITEMS)) {
    const item = marketBlock[key];
    if (item === undefined) continue;
    if (!item || !isNum(item.value) || item.value <= 0) {
      warnings.push(`Ignored ${key}: the value is missing or not positive.`);
      continue;
    }
    const { lastUpdated, stale } = checkStamp(item.lastUpdated, key, now, warnings);
    market[key] = {
      value: item.value,
      changePct: isNum(item.changePct) && Math.abs(item.changePct) <= 30 ? item.changePct : null,
      unit: typeof item.unit === 'string' && item.unit ? item.unit : MARKET_ITEMS[key].unit,
      source: cleanSource(item.source),
      lastUpdated,
      live: true,
      stale,
    };
    accepted += 1;
  }

  return { rates, market, warnings, accepted };
}

/**
 * Fetch and normalise. Never throws. If the feed is missing or broken the snapshot says so
 * and carries the default assumptions instead.
 */
export async function fetchMarketSnapshot({ url = getFeedUrl(), fetchImpl, now = new Date(), timeoutMs = 8000 } = {}) {
  if (!url) return { ...DEFAULT_SNAPSHOT };
  const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!doFetch) return { ...DEFAULT_SNAPSHOT, error: 'This environment cannot fetch data.' };

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await doFetch(url, controller ? { signal: controller.signal, cache: 'no-store' } : undefined);
    if (!response.ok) throw new Error(`The data feed returned status ${response.status}.`);
    const raw = await response.json();
    const { rates, market, warnings, accepted } = normalizeFeed(raw, { now });
    if (accepted === 0) {
      return { ...DEFAULT_SNAPSHOT, warnings, error: 'The data feed contained nothing usable.' };
    }
    return { rates, market, fetchedAt: now.toISOString(), live: true, warnings, error: null };
  } catch (error) {
    const message = error.name === 'AbortError' ? 'The data feed took too long to respond.' : error.message || 'The data feed could not be reached.';
    return { ...DEFAULT_SNAPSHOT, error: message };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
