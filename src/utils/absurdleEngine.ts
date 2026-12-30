import { LetterState } from '../types/game';
import { evaluateGuess } from './wordleEngine';

function encodePattern(pattern: LetterState[]): string {
  let s = '';
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === 'correct') s += '2';
    else if (pattern[i] === 'present') s += '1';
    else s += '0';
  }
  return s;
}

function scorePattern(key: string): [number, number] {
  let corrects = 0;
  let presents = 0;
  for (let i = 0; i < key.length; i++) {
    if (key[i] === '2') corrects++;
    else if (key[i] === '1') presents++;
  }
  return [corrects, presents];
}

export interface AbsurdleStep {
  pattern: LetterState[];
  nextCandidates: string[];
  solved: boolean;
}

/**
 * Motore avversariale "Assurdle" (Absurdle):
 * raggruppa tutte le parole ancora possibili per pattern di risposta
 * e sceglie il gruppo più numeroso (spareggio: meno verdi, poi meno gialli).
 */
export function stepAbsurdle(guess: string, candidates: string[]): AbsurdleStep {
  const buckets = new Map<string, { pattern: LetterState[]; words: string[] }>();

  for (const cand of candidates) {
    const pattern = evaluateGuess(guess, cand);
    const key = encodePattern(pattern);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { pattern, words: [] };
      buckets.set(key, bucket);
    }
    bucket.words.push(cand);
  }

  const allGreen = '2'.repeat(guess.length);
  let bestKey = '';
  let bestCount = -1;
  let bestCorrect = Infinity;
  let bestPresent = Infinity;

  for (const [key, bucket] of buckets.entries()) {
    const count = bucket.words.length;
    const [corr, pres] = scorePattern(key);

    // Avoid giving away the win if any other bucket is tied
    const isWin = key === allGreen;
    const bestIsWin = bestKey === allGreen;

    const better =
      count > bestCount ||
      (count === bestCount && bestIsWin && !isWin) ||
      (count === bestCount && isWin === bestIsWin && corr < bestCorrect) ||
      (count === bestCount && isWin === bestIsWin && corr === bestCorrect && pres < bestPresent) ||
      (count === bestCount && isWin === bestIsWin && corr === bestCorrect && pres === bestPresent && key < bestKey);

    if (better) {
      bestKey = key;
      bestCount = count;
      bestCorrect = corr;
      bestPresent = pres;
    }
  }

  const chosen = buckets.get(bestKey)!;
  return {
    pattern: chosen.pattern,
    nextCandidates: chosen.words,
    solved: bestKey === allGreen,
  };
}
