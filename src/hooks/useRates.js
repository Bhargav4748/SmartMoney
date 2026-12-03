import { useAppState } from './useAppState.jsx';

/** Current rates and market data, always from the validated snapshot. */
export function useRates() {
  const { market } = useAppState();
  return { rates: market.rates, market: market.market, live: market.live, error: market.error, warnings: market.warnings, fetchedAt: market.fetchedAt };
}
