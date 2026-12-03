import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { makeId } from '../utils/ids.js';
import { toISO } from '../utils/dates.js';
import { DEFAULT_SNAPSHOT, fetchMarketSnapshot, getFeedUrl } from '../services/marketDataService.js';
import { clearState, exportJSON, loadState, parseImport, saveState } from '../services/persistence.js';
import { recalculateGoals } from '../calculations/refreshReality.js';

const EMPTY = {
  profile: { income: 0, expenses: 0, savings: 0, set: false },
  goals: [],
  user: { name: '', avatar: { type: 'preset', id: 'ring' }, memberSince: null },
  prefs: { welcomed: false, numberStyle: 'indian' },
  market: DEFAULT_SNAPSHOT,
  lastRefresh: null,
};

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = useState(() => loadState(EMPTY));
  const [savedAt, setSavedAt] = useState(null);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    const at = saveState(state);
    if (at) setSavedAt(at);
  }, [state]);

  /* ---------- profile, user, prefs ---------- */
  const setProfile = useCallback((patch) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch, set: true } }));
  }, []);

  const setUser = useCallback((patch) => {
    setState((s) => ({ ...s, user: { ...s.user, ...patch } }));
  }, []);

  const setPrefs = useCallback((patch) => {
    setState((s) => ({ ...s, prefs: { ...s.prefs, ...patch } }));
  }, []);

  const completeWelcome = useCallback(({ name = '' } = {}) => {
    setState((s) => ({
      ...s,
      user: { ...s.user, name: name.trim(), memberSince: s.user.memberSince || toISO(new Date()) },
      prefs: { ...s.prefs, welcomed: true },
    }));
  }, []);

  /* ---------- goals ---------- */
  const addGoal = useCallback((goal) => {
    const id = makeId('goal');
    const record = {
      id,
      createdAt: toISO(new Date()),
      contributions: [],
      completedAt: null,
      lastProjection: goal.original?.projectedValue ?? null,
      ...goal,
    };
    setState((s) => ({ ...s, goals: [record, ...s.goals] }));
    return id;
  }, []);

  const updateGoal = useCallback((id, patch) => {
    setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  }, []);

  const removeGoal = useCallback((id) => {
    setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
  }, []);

  const addContribution = useCallback((id, amount) => {
    if (!(amount > 0)) return;
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id === id ? { ...g, contributions: [{ id: makeId('c'), date: toISO(new Date()), amount }, ...(g.contributions || [])] } : g,
      ),
    }));
  }, []);

  const toggleComplete = useCallback((id) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === id ? { ...g, completedAt: g.completedAt ? null : toISO(new Date()) } : g)),
    }));
  }, []);

  /* ---------- live data ---------- */
  const refreshMarket = useCallback(async () => {
    const url = getFeedUrl();
    const previous = ref.current.market;
    if (!url) return previous;
    const snapshot = await fetchMarketSnapshot({ url });
    // A failed refresh keeps the last good data and records what went wrong.
    const next = snapshot.live ? snapshot : { ...previous, error: snapshot.error, warnings: snapshot.warnings };
    setState((s) => ({ ...s, market: next }));
    return next;
  }, []);

  useEffect(() => {
    if (getFeedUrl()) refreshMarket();
  }, [refreshMarket]);

  /** Fetch fresh data, recalculate every goal, remember the new estimates. */
  const refreshReality = useCallback(async () => {
    const market = await refreshMarket();
    const now = new Date();
    const results = recalculateGoals(ref.current.goals, market.rates, now);
    setState((s) => ({
      ...s,
      lastRefresh: now.toISOString(),
      goals: s.goals.map((g) => {
        const r = results.find((x) => x.id === g.id);
        return r && r.value != null ? { ...g, lastProjection: r.value } : g;
      }),
    }));
    return { market, results, feedConfigured: Boolean(getFeedUrl()) };
  }, [refreshMarket]);

  /* ---------- data control ---------- */
  const exportData = useCallback(() => exportJSON(ref.current), []);

  const importData = useCallback((text) => {
    const next = parseImport(text, EMPTY);
    setState(next);
    return next.goals.length;
  }, []);

  const resetAll = useCallback(() => {
    clearState();
    setState(EMPTY);
    setSavedAt(null);
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      savedAt,
      setProfile,
      setUser,
      setPrefs,
      completeWelcome,
      addGoal,
      updateGoal,
      removeGoal,
      addContribution,
      toggleComplete,
      refreshMarket,
      refreshReality,
      exportData,
      importData,
      resetAll,
    }),
    [state, savedAt, setProfile, setUser, setPrefs, completeWelcome, addGoal, updateGoal, removeGoal, addContribution, toggleComplete, refreshMarket, refreshReality, exportData, importData, resetAll],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside <AppStateProvider>');
  return ctx;
}
