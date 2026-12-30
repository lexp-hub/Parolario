import { LetterState } from '../types/game';

/**
 * Valuta un tentativo contro la parola bersaglio usando l'algoritmo classico a 2 passaggi
 * per gestire correttamente le lettere ripetute.
 */
export function evaluateGuess(guess: string, target: string): LetterState[] {
  const n = target.length;
  const result: LetterState[] = Array(n).fill('absent');
  const remaining: Record<string, number> = {};

  for (let i = 0; i < n; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct';
    } else {
      remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < n; i++) {
    if (result[i] === 'correct') continue;
    const ch = guess[i];
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = 'present';
      remaining[ch] -= 1;
    }
  }

  return result;
}

const STATE_PRIORITY: Record<LetterState, number> = {
  empty: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function getKeyboardStates(
  guesses: string[],
  evals: LetterState[][]
): Record<string, LetterState> {
  const map: Record<string, LetterState> = {};
  for (let r = 0; r < guesses.length; r++) {
    const g = guesses[r];
    const ev = evals[r];
    if (!ev) continue;
    for (let i = 0; i < g.length; i++) {
      const ch = g[i];
      const next = ev[i];
      const prev = map[ch] ?? 'empty';
      if (STATE_PRIORITY[next] > STATE_PRIORITY[prev]) {
        map[ch] = next;
      }
    }
  }
  return map;
}

/**
 * Verifica i vincoli della Modalità Difficile (Hard Mode):
 * - ogni lettera verde deve restare nella stessa posizione
 * - ogni lettera gialla (o verde) deve comparire almeno tante volte quante confermate
 */
export function validateHardMode(
  guess: string,
  previousGuesses: string[],
  previousEvals: LetterState[][]
): string | null {
  if (previousGuesses.length === 0) return null;

  const fixed: Record<number, string> = {};
  const minCounts: Record<string, number> = {};

  for (let r = 0; r < previousGuesses.length; r++) {
    const prev = previousGuesses[r];
    const ev = previousEvals[r];
    if (!ev) continue;
    const rowCounts: Record<string, number> = {};
    for (let i = 0; i < prev.length; i++) {
      if (ev[i] === 'correct') {
        fixed[i] = prev[i];
        rowCounts[prev[i]] = (rowCounts[prev[i]] ?? 0) + 1;
      } else if (ev[i] === 'present') {
        rowCounts[prev[i]] = (rowCounts[prev[i]] ?? 0) + 1;
      }
    }
    for (const [ch, cnt] of Object.entries(rowCounts)) {
      minCounts[ch] = Math.max(minCounts[ch] ?? 0, cnt);
    }
  }

  for (const [idxStr, reqCh] of Object.entries(fixed)) {
    const idx = Number(idxStr);
    if (guess[idx] !== reqCh) {
      return `La ${idx + 1}ª lettera deve essere ${reqCh}`;
    }
  }

  const guessCounts: Record<string, number> = {};
  for (const ch of guess) {
    guessCounts[ch] = (guessCounts[ch] ?? 0) + 1;
  }

  for (const [ch, needed] of Object.entries(minCounts)) {
    if ((guessCounts[ch] ?? 0) < needed) {
      return needed === 1
        ? `Il tentativo deve contenere la lettera ${ch}`
        : `Il tentativo deve contenere almeno ${needed} lettere ${ch}`;
    }
  }

  return null;
}

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailySeed(gameKey: string): number {
  return hashString(`${getTodayKey()}::${gameKey}`);
}

export function pickRandom<T>(items: T[], rng: () => number = Math.random): T {
  return items[Math.floor(rng() * items.length)];
}

export function pickUnique<T>(items: T[], count: number, rng: () => number = Math.random): T[] {
  const pool = [...items];
  const out: T[] = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const idx = i + Math.floor(rng() * (pool.length - i));
    [pool[i], pool[idx]] = [pool[idx], pool[i]];
    out.push(pool[i]);
  }
  return out;
}

export function formatShareGrid(
  title: string,
  evals: LetterState[][],
  subtitle?: string,
  highContrast?: boolean
): string {
  const map: Record<LetterState, string> = highContrast
    ? { correct: '🟧', present: '🟦', absent: '⬜', empty: '⬜' }
    : { correct: '🟩', present: '🟨', absent: '⬜', empty: '⬜' };
  const rows = evals.map((row) => row.map((s) => map[s]).join('')).join('\n');
  return [title, subtitle, '', rows].filter((x) => x !== undefined).join('\n');
}
