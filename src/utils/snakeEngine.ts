import { SnakeTheme } from '../types/game';

export interface SnakeWordPlacement {
  id: string;
  word: string;
  isSpangram: boolean;
  cells: number[]; // cell indices row*cols + col
}

export interface SnakePuzzle {
  id: string;
  title: string;
  clue: string;
  rows: number;
  cols: number;
  letters: string[]; // length rows * cols
  placements: SnakeWordPlacement[];
  isFreeMode?: boolean;
}

function getOrthNeighbors(idx: number, rows: number, cols: number): number[] {
  const r = Math.floor(idx / cols);
  const c = idx % cols;
  const out: number[] = [];
  if (r > 0) out.push((r - 1) * cols + c);
  if (r < rows - 1) out.push((r + 1) * cols + c);
  if (c > 0) out.push(r * cols + (c - 1));
  if (c < cols - 1) out.push(r * cols + (c + 1));
  return out;
}

export function areAdjacent8(a: number, b: number, cols: number): boolean {
  const ra = Math.floor(a / cols);
  const ca = a % cols;
  const rb = Math.floor(b / cols);
  const cb = b % cols;
  const dr = Math.abs(ra - rb);
  const dc = Math.abs(ca - cb);
  return (dr > 0 || dc > 0) && dr <= 1 && dc <= 1;
}

/**
 * Genera un percorso hamiltoniano organico su rows×cols usando l'algoritmo backbite.
 * Garantisce al 100% copertura di tutte le caselle senza buchi né ripetizioni.
 */
export function generateHamiltonianPath(
  rows: number,
  cols: number,
  rng: () => number = Math.random
): number[] {
  // Start with standard serpentine path
  const path: number[] = [];
  for (let r = 0; r < rows; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < cols; c++) path.push(r * cols + c);
    } else {
      for (let c = cols - 1; c >= 0; c--) path.push(r * cols + c);
    }
  }

  // Perform 350 random backbite moves
  const iterations = 350;
  for (let it = 0; it < iterations; it++) {
    const flipEnd = rng() < 0.5;
    if (flipEnd) {
      path.reverse();
    }
    const end = path[path.length - 1];
    const prev = path[path.length - 2];
    const neighbors = getOrthNeighbors(end, rows, cols).filter((n) => n !== prev);
    if (neighbors.length === 0) continue;
    const chosen = neighbors[Math.floor(rng() * neighbors.length)];
    const pos = path.indexOf(chosen);
    if (pos >= 0 && pos < path.length - 2) {
      // Reverse subpath after pos
      const head = path.slice(0, pos + 1);
      const tail = path.slice(pos + 1).reverse();
      path.length = 0;
      path.push(...head, ...tail);
    }
  }

  return path;
}

export function buildSnakePuzzle(
  theme: SnakeTheme,
  rng: () => number = Math.random
): SnakePuzzle {
  const { rows, cols } = theme;
  const path = generateHamiltonianPath(rows, cols, rng);

  // Build ordered list of words with spangram placed near the middle for extra fun
  const regularWords = [...theme.words];
  for (let i = regularWords.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [regularWords[i], regularWords[j]] = [regularWords[j], regularWords[i]];
  }
  const mid = Math.floor(regularWords.length / 2);
  const allEntries: { word: string; isSpangram: boolean }[] = [];
  for (let i = 0; i < regularWords.length; i++) {
    if (i === mid) allEntries.push({ word: theme.spangram, isSpangram: true });
    allEntries.push({ word: regularWords[i], isSpangram: false });
  }

  const letters = Array(rows * cols).fill('');
  const placements: SnakeWordPlacement[] = [];

  let cursor = 0;
  allEntries.forEach((entry, idx) => {
    const len = entry.word.length;
    const cells = path.slice(cursor, cursor + len);
    // Sometimes reverse placement along the segment for extra winding variety
    if (rng() < 0.5) {
      cells.reverse();
    }
    for (let i = 0; i < len; i++) {
      letters[cells[i]] = entry.word[i];
    }
    placements.push({
      id: `${theme.id}-${idx}-${entry.word}`,
      word: entry.word,
      isSpangram: entry.isSpangram,
      cells,
    });
    cursor += len;
  });

  return {
    id: theme.id,
    title: theme.title,
    clue: theme.clue,
    rows,
    cols,
    letters,
    placements,
  };
}

/**
 * Genera una griglia Serpente Libero infinita da 30 celle (6×5) partendo da parole comuni del dizionario.
 */
export function buildRandomSnakePuzzle(
  rows: number,
  cols: number,
  wordPools: Record<number, string[]>,
  rng: () => number = Math.random
): SnakePuzzle {
  const total = rows * cols;
  const chosenWords: string[] = [];
  const used = new Set<string>();
  let remaining = total;

  while (remaining > 0) {
    let targetLen = 5;
    if (remaining <= 7) targetLen = remaining;
    else if (remaining === 8) targetLen = 4;
    else if (remaining === 9) targetLen = rng() < 0.5 ? 4 : 5;
    else {
      const options = [4, 5, 6].filter((l) => remaining - l >= 4);
      targetLen = options[Math.floor(rng() * options.length)] ?? 4;
    }

    const pool = wordPools[targetLen] ?? wordPools[5] ?? [];
    if (pool.length === 0) break;
    let pick = pool[Math.floor(rng() * pool.length)];
    let guard = 0;
    while (used.has(pick) && guard < 40) {
      pick = pool[Math.floor(rng() * pool.length)];
      guard++;
    }
    used.add(pick);
    chosenWords.push(pick);
    remaining -= pick.length;
  }

  // Pick longest word as spangram-equivalent
  let longestIdx = 0;
  for (let i = 1; i < chosenWords.length; i++) {
    if (chosenWords[i].length > chosenWords[longestIdx].length) {
      longestIdx = i;
    }
  }
  const spangram = chosenWords.splice(longestIdx, 1)[0];

  const theme: SnakeTheme = {
    id: `libero-${Math.floor(rng() * 1e9)}`,
    title: 'Serpente Libero',
    clue: `Trova tutte le ${chosenWords.length + 1} parole nascoste nella griglia`,
    rows,
    cols,
    spangram,
    words: chosenWords,
  };

  const puzzle = buildSnakePuzzle(theme, rng);
  puzzle.isFreeMode = true;
  return puzzle;
}

export function isValidTrace(trace: number[], cols: number): boolean {
  if (trace.length === 0) return false;
  const seen = new Set<number>();
  for (let i = 0; i < trace.length; i++) {
    const c = trace[i];
    if (seen.has(c)) return false;
    seen.add(c);
    if (i > 0 && !areAdjacent8(trace[i - 1], c, cols)) return false;
  }
  return true;
}

export interface SnakeMatchResult {
  matchedPlacement: SnakeWordPlacement;
  word: string;
}

/**
 * Controlla se la traccia del giocatore corrisponde a una delle parole target non ancora trovate.
 * Gestisce anche il caso in cui il giocatore usa una lettera duplicata adiacente di un'altra parola:
 * in quel caso scambia solo se la parola rimanente resta un percorso valido in 8 direzioni.
 */
export function matchSnakeTrace(
  trace: number[],
  puzzle: SnakePuzzle,
  foundIds: Set<string>
): SnakeMatchResult | null {
  if (!isValidTrace(trace, puzzle.cols)) return null;
  const word = trace.map((idx) => puzzle.letters[idx]).join('');
  const revWord = word.split('').reverse().join('');

  const remaining = puzzle.placements.filter((p) => !foundIds.has(p.id));

  // 1. Exact cell path match (forward or backward)
  for (const p of remaining) {
    if (p.cells.length !== trace.length) continue;
    const sameFwd = p.cells.every((c, i) => c === trace[i]);
    const sameRev = p.cells.every((c, i) => c === trace[trace.length - 1 - i]);
    if (sameFwd || sameRev) {
      return { matchedPlacement: p, word: p.word };
    }
  }

  // 2. Alternate valid trace using unused cells with identical letters (prevents frustrating false rejections)
  const usedByFound = new Set<number>();
  for (const p of puzzle.placements) {
    if (foundIds.has(p.id)) {
      for (const c of p.cells) usedByFound.add(c);
    }
  }
  if (trace.some((c) => usedByFound.has(c))) return null;

  for (const p of remaining) {
    if (p.word !== word && p.word !== revWord) continue;
    // Only accept if player reused a cell whose letter equals the displaced cell
    const newSet = new Set(trace);
    const missingFromOld = p.cells.filter((c) => !newSet.has(c));
    const addedFromOther = trace.filter((c) => !p.cells.includes(c));
    if (missingFromOld.length !== addedFromOther.length || addedFromOther.length === 0) continue;
    if (addedFromOther.every((c, i) => puzzle.letters[c] === puzzle.letters[missingFromOld[i]])) {
      return {
        matchedPlacement: {
          ...p,
          cells: [...trace],
        },
        word: p.word,
      };
    }
  }

  return null;
}
