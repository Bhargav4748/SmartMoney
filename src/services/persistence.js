// PERSISTENCE SEAM
//
// Everything the app knows is one JSON document. Today it lives in this browser's localStorage.
// A cloud provider (Supabase, Firebase) would replace loadState/saveState here and nowhere else.

import { loadJSON, saveJSON, removeKey } from '../utils/storage.js';
import { DEFAULT_RATES } from '../data/rates.js';

export const STORAGE_KEY = 'smartmoney:v2';
const LEGACY_KEY = 'smartmoney:v1';
export const SCHEMA_VERSION = 2;

/** Bring any saved document up to the current shape. Never throws on odd input. */
export function migrate(saved, defaults, { legacy = false } = {}) {
  const src = saved && typeof saved === 'object' ? saved : {};
  const goals = Array.isArray(src.goals) ? src.goals : [];
  const market = src.market && src.market.rates ? { ...defaults.market, ...src.market, rates: { ...DEFAULT_RATES, ...src.market.rates } } : defaults.market;
  const next = {
    ...defaults,
    profile: { ...defaults.profile, ...(src.profile || {}) },
    user: { ...defaults.user, ...(src.user || {}) },
    prefs: { ...defaults.prefs, ...(src.prefs || {}) },
    goals,
    market,
    lastRefresh: src.lastRefresh || null,
  };
  if (legacy) {
    // People who used the earlier build should not be sent back through the welcome screen.
    next.prefs.welcomed = true;
    if (!next.user.memberSince) {
      const dates = goals.map((g) => g.createdAt).filter(Boolean).sort();
      next.user.memberSince = dates[0] || new Date().toISOString().slice(0, 10);
    }
  }
  return next;
}

export function loadState(defaults) {
  const current = loadJSON(STORAGE_KEY, null);
  if (current) return migrate(current, defaults);
  const legacy = loadJSON(LEGACY_KEY, null);
  if (legacy && legacy.profile) return migrate(legacy, defaults, { legacy: true });
  return defaults;
}

/** Returns the ISO time of the save, or null if the browser refused. */
export function saveState(state) {
  const savedAt = new Date().toISOString();
  return saveJSON(STORAGE_KEY, { ...state, version: SCHEMA_VERSION, savedAt }) ? savedAt : null;
}

export function clearState() {
  removeKey(STORAGE_KEY);
  removeKey(LEGACY_KEY);
}

export function exportJSON(state) {
  return JSON.stringify({ app: 'smartmoney', version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data: state }, null, 2);
}

/** Validate an exported file. Throws an Error with a plain message when it is not usable. */
export function parseImport(text, defaults) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!doc || doc.app !== 'smartmoney' || !doc.data || typeof doc.data !== 'object') {
    throw new Error('That does not look like a SmartMoney export.');
  }
  const { profile, goals } = doc.data;
  if (goals !== undefined && !Array.isArray(goals)) throw new Error('The goals in that file are damaged.');
  if (profile !== undefined && typeof profile !== 'object') throw new Error('The profile in that file is damaged.');
  const clean = (goals || []).filter((g) => g && typeof g.id === 'string' && Number(g.targetAmount) > 0 && typeof g.targetDate === 'string');
  const next = migrate({ ...doc.data, goals: clean }, defaults);
  next.prefs.welcomed = true;
  return next;
}
