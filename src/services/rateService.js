// Data / API layer:  external data -> rateService -> SmartMoney -> calculator -> simulation.
//
// The app never hardcodes rates in components. It asks this service, which returns
// { [rateKey]: { rate, source, lastUpdated, live } }.
//
// To go live: host JSON like
//   { "fd": { "rate": 7.1, "source": "Example Bank", "lastUpdated": "2026-09-19" }, ... }
// and set VITE_RATES_URL in a .env file. Missing keys fall back to the defaults.

import { DEFAULT_RATES } from '../data/rates.js';

export async function loadRates() {
  const url = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_RATES_URL : undefined;
  if (!url) return { rates: DEFAULT_RATES, live: false, error: null };

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Rate feed returned ${response.status}`);
    const remote = await response.json();
    const merged = { ...DEFAULT_RATES };
    for (const key of Object.keys(DEFAULT_RATES)) {
      const item = remote?.[key];
      if (item && typeof item.rate === 'number' && item.rate >= 0) {
        merged[key] = {
          rate: item.rate,
          source: item.source || 'External feed',
          lastUpdated: item.lastUpdated || 'unknown',
          live: true,
        };
      }
    }
    return { rates: merged, live: true, error: null };
  } catch (error) {
    return { rates: DEFAULT_RATES, live: false, error: error.message };
  }
}
