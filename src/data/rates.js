// DEFAULT RATE ASSUMPTIONS - not live market data.
//
// These are illustrative placeholders so the simulator works without a data feed. Every rate carries a
// source, a "last updated" date and a type. To use live figures, set VITE_RATES_URL
// (see services/marketDataService.js and README.md).

const assumption = (rate, source = 'SmartMoney default assumption') => ({
  rate,
  source,
  lastUpdated: '2026-09-20',
  live: false,
  type: 'assumption',
  stale: false,
});

export const DEFAULT_RATES = {
  savings: assumption(3.0),
  rd: assumption(6.5),
  fd: assumption(6.8),
  govtSavings: assumption(7.0),
  debtFund: assumption(7.0),
  gold: assumption(8.0, 'Long-run illustrative assumption'),
  hybrid: assumption(9.0, 'Long-run illustrative assumption'),
  equityFund: assumption(11.0, 'Long-run illustrative assumption'),
  stocks: assumption(12.0, 'Long-run illustrative assumption'),
};
