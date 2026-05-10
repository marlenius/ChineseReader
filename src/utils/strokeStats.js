import { LOCAL_STORAGE_KEYS } from './constants.js';

function canUseLocalStorage() {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function readStrokeStats() {
  if (!canUseLocalStorage()) return {};

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.strokeStats);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

function writeStrokeStats(stats) {
  if (!canUseLocalStorage()) return;

  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.strokeStats, JSON.stringify(stats));
  } catch {
    // localStorage may be full or blocked; quiz should still work.
  }
}

export function saveStrokeAttempt({ char, mistakes }) {
  if (!char) return null;

  const stats = readStrokeStats();
  const previous = stats[char] ?? {
    char,
    attempts: 0,
    totalMistakes: 0,
    lastTried: null,
  };

  const next = {
    char,
    attempts: previous.attempts + 1,
    totalMistakes: previous.totalMistakes + Math.max(0, mistakes),
    lastTried: new Date().toISOString(),
  };

  stats[char] = next;
  writeStrokeStats(stats);
  return next;
}

export function getStrokeStat(char) {
  return readStrokeStats()[char] ?? null;
}
