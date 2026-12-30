import { AllStats, GameId, GameStatEntry, UserSettings } from '../types/game';

const SETTINGS_KEY = 'parolario_settings_v3';
const STATS_KEY = 'parolario_stats_v1';

const VALID_PALETTES = new Set(['nord', 'macchiato', 'frappe', 'latte', 'pesca', 'cielo']);

export const DEFAULT_SETTINGS: UserSettings = {
  palette: 'nord',
  highContrast: false,
  hardMode: false,
  soundEnabled: true,
};

export const DEFAULT_STATS: AllStats = {
  games: {},
  ladderCompletedIds: [],
  snakeCompletedIds: [],
  dailyCompletedKeys: [],
};

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const palette = VALID_PALETTES.has(parsed.palette) ? parsed.palette : 'nord';
    return { ...DEFAULT_SETTINGS, ...parsed, palette };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadStats(): AllStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw);
    return {
      games: parsed.games ?? {},
      ladderCompletedIds: Array.isArray(parsed.ladderCompletedIds) ? parsed.ladderCompletedIds : [],
      snakeCompletedIds: Array.isArray(parsed.snakeCompletedIds) ? parsed.snakeCompletedIds : [],
      dailyCompletedKeys: Array.isArray(parsed.dailyCompletedKeys) ? parsed.dailyCompletedKeys : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: AllStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export function recordGameResult(
  stats: AllStats,
  gameId: Exclude<GameId, 'home'>,
  won: boolean,
  score?: number,
  dailyKey?: string
): AllStats {
  const prev: GameStatEntry = stats.games[gameId] ?? {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
  };
  const nextStreak = won ? prev.currentStreak + 1 : 0;
  const nextBest =
    score !== undefined
      ? prev.bestScore !== undefined
        ? Math.max(prev.bestScore, score)
        : score
      : prev.bestScore;

  const dailyCompletedKeys =
    dailyKey && won && !stats.dailyCompletedKeys.includes(dailyKey)
      ? [...stats.dailyCompletedKeys, dailyKey]
      : stats.dailyCompletedKeys;

  const next: AllStats = {
    ...stats,
    games: {
      ...stats.games,
      [gameId]: {
        played: prev.played + 1,
        won: prev.won + (won ? 1 : 0),
        currentStreak: nextStreak,
        maxStreak: Math.max(prev.maxStreak, nextStreak),
        bestScore: nextBest,
      },
    },
    dailyCompletedKeys,
  };
  saveStats(next);
  return next;
}

export function markThemeCompleted(
  stats: AllStats,
  kind: 'ladder' | 'snake',
  themeId: string
): AllStats {
  const key = kind === 'ladder' ? 'ladderCompletedIds' : 'snakeCompletedIds';
  const list = stats[key];
  if (list.includes(themeId)) return stats;
  const next: AllStats = { ...stats, [key]: [...list, themeId] };
  saveStats(next);
  return next;
}

export function resetAllStats(): AllStats {
  saveStats(DEFAULT_STATS);
  return DEFAULT_STATS;
}
