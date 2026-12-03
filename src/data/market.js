// Constants for the live-data layer.

/** Data older than this is flagged as stale in the UI. */
export const STALE_AFTER_DAYS = 7;

/** Any single rate outside 0-40% a year is treated as bad data and ignored. */
export const RATE_MAX = 40;

export const MARKET_ITEMS = {
  gold: { label: 'Gold', unit: 'per 10 g' },
  nifty: { label: 'NIFTY 50', unit: 'points' },
};
