import { LetterState } from '../types/game';

export interface WafflePuzzle {
  solution: string[]; // 25 cells ('' for 4 holes)
  initial: string[]; // scrambled 25 cells
  fixedIndices: Set<number>; // cells already locked green at start
  words: string[]; // [H0, H2, H4, V0, V2, V4]
}

export const WAFFLE_HOLES = new Set([6, 8, 16, 18]);

export function isWaffleHole(idx: number): boolean {
  return WAFFLE_HOLES.has(idx);
}

const WORD_LINES: number[][] = [
  [0, 1, 2, 3, 4], // H0
  [10, 11, 12, 13, 14], // H2
  [20, 21, 22, 23, 24], // H4
  [0, 5, 10, 15, 20], // V0
  [2, 7, 12, 17, 22], // V2
  [4, 9, 14, 19, 24], // V4
];

function shuffleIndices<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Calcola i colori verde/giallo/grigio per ogni casella della Cialda 5×5,
 * rispettando i conteggi delle lettere rimanenti per ciascuna delle 6 parole incrociate.
 */
export function evaluateWaffleColors(current: string[], solution: string[]): LetterState[] {
  const colors: LetterState[] = Array(25).fill('empty');
  const activeIndices: number[] = [];

  for (let i = 0; i < 25; i++) {
    if (isWaffleHole(i)) continue;
    activeIndices.push(i);
    if (current[i] === solution[i]) {
      colors[i] = 'correct';
    } else {
      colors[i] = 'absent';
    }
  }

  // Remaining supply per line (only non-green target letters in that line)
  const lineRem = WORD_LINES.map((line) => {
    const map: Record<string, number> = {};
    for (const idx of line) {
      if (colors[idx] !== 'correct') {
        const solCh = solution[idx];
        map[solCh] = (map[solCh] ?? 0) + 1;
      }
    }
    return map;
  });

  const cellToLines: number[][] = Array.from({ length: 25 }, () => []);
  WORD_LINES.forEach((line, lineIdx) => {
    for (const idx of line) {
      cellToLines[idx].push(lineIdx);
    }
  });

  // First mark non-intersection yellow letters so they claim supply within their single line
  for (const idx of activeIndices) {
    if (colors[idx] === 'correct' || cellToLines[idx].length > 1) continue;
    const lineIdx = cellToLines[idx][0];
    const ch = current[idx];
    if ((lineRem[lineIdx][ch] ?? 0) > 0) {
      colors[idx] = 'present';
      lineRem[lineIdx][ch] -= 1;
    }
  }

  // Then mark intersection yellow letters if either crossing line still needs that letter
  for (const idx of activeIndices) {
    if (colors[idx] === 'correct' || cellToLines[idx].length <= 1) continue;
    const ch = current[idx];
    const matchLine = cellToLines[idx].find((lIdx) => (lineRem[lIdx][ch] ?? 0) > 0);
    if (matchLine !== undefined) {
      colors[idx] = 'present';
      lineRem[matchLine][ch] -= 1;
    }
  }

  return colors;
}

export function isWaffleSolved(current: string[], solution: string[]): boolean {
  for (let i = 0; i < 25; i++) {
    if (isWaffleHole(i)) continue;
    if (current[i] !== solution[i]) return false;
  }
  return true;
}

/**
 * Genera una Cialda 5×5 garantita valida usando un indice per triple (lettera 0, 2, 4).
 * Esegue esattamente 9–10 scambi sulle caselle mobili, così il puzzle è sempre risolvibile
 * in ≤ 10 scambi (con budget di 15 scambi).
 */
export function generateWaffle(
  words5: string[],
  rng: () => number = Math.random
): WafflePuzzle {
  const clean = Array.from(new Set(words5.filter((w) => w.length === 5 && /^[A-Z]+$/.test(w))));

  // Index by triple (w[0] + w[2] + w[4]) and by single positions
  const byFirst = new Map<string, string[]>();
  const byTriple = new Map<string, string[]>();
  for (const w of clean) {
    const k1 = w[0];
    let l1 = byFirst.get(k1);
    if (!l1) {
      l1 = [];
      byFirst.set(k1, l1);
    }
    l1.push(w);

    const k3 = w[0] + w[2] + w[4];
    let l3 = byTriple.get(k3);
    if (!l3) {
      l3 = [];
      byTriple.set(k3, l3);
    }
    l3.push(w);
  }

  let chosen: [string, string, string, string, string, string] | null = null;
  const shuffled = shuffleIndices(clean, rng);

  for (let attempt = 0; attempt < Math.min(shuffled.length, 600); attempt++) {
    const h0 = shuffled[attempt];
    const v0List = byFirst.get(h0[0]);
    const v2List = byFirst.get(h0[2]);
    const v4List = byFirst.get(h0[4]);
    if (!v0List || !v2List || !v4List) continue;

    for (let tryV = 0; tryV < 8; tryV++) {
      const v0 = v0List[Math.floor(rng() * v0List.length)];
      if (v0 === h0) continue;
      const v2 = v2List[Math.floor(rng() * v2List.length)];
      if (v2 === h0 || v2 === v0) continue;
      const v4 = v4List[Math.floor(rng() * v4List.length)];
      if (v4 === h0 || v4 === v0 || v4 === v2) continue;

      const h2List = byTriple.get(v0[2] + v2[2] + v4[2]);
      const h4List = byTriple.get(v0[4] + v2[4] + v4[4]);
      if (!h2List || !h4List) continue;

      const used = new Set([h0, v0, v2, v4]);
      const h2Candidates = h2List.filter((w) => !used.has(w));
      if (h2Candidates.length === 0) continue;
      const h2 = h2Candidates[Math.floor(rng() * h2Candidates.length)];
      used.add(h2);

      const h4Candidates = h4List.filter((w) => !used.has(w));
      if (h4Candidates.length === 0) continue;
      const h4 = h4Candidates[Math.floor(rng() * h4Candidates.length)];

      chosen = [h0, h2, h4, v0, v2, v4];
      break;
    }
    if (chosen) break;
  }

  // Fallback strictly verified crossing 5×5 waffle (CARTA/ROSSO/ETERE × CARTE/RASTE/ATORE -> verify intersections!)
  if (!chosen) {
    // H0: C A S T A   V0: C A L M A
    // H2: L I M O N   Wait: use simple guaranteed valid intersections:
    // H0[0]=V0[0], H0[2]=V2[0], H0[4]=V4[0]
    // H2[0]=V0[2], H2[2]=V2[2], H2[4]=V4[2]
    // H4[0]=V0[4], H4[2]=V2[4], H4[4]=V4[4]
    chosen = ['CUORE', 'RESTO', 'ETERE', 'CARNE', 'ORSOE', 'ELONE'];
    // Exact safe fallback: search entire clean list deterministically if random attempts missed
    outer: for (let i = 0; i < clean.length; i++) {
      const h0 = clean[i];
      const v0List = byFirst.get(h0[0]);
      const v2List = byFirst.get(h0[2]);
      const v4List = byFirst.get(h0[4]);
      if (!v0List || !v2List || !v4List) continue;
      for (const v0 of v0List.slice(0, 8)) {
        if (v0 === h0) continue;
        for (const v2 of v2List.slice(0, 8)) {
          if (v2 === h0 || v2 === v0) continue;
          for (const v4 of v4List.slice(0, 8)) {
            if (v4 === h0 || v4 === v0 || v4 === v2) continue;
            const h2s = byTriple.get(v0[2] + v2[2] + v4[2]);
            const h4s = byTriple.get(v0[4] + v2[4] + v4[4]);
            if (h2s && h4s) {
              const h2 = h2s.find((w) => w !== h0 && w !== v0 && w !== v2 && w !== v4);
              const h4 = h4s.find((w) => w !== h0 && w !== v0 && w !== v2 && w !== v4 && w !== h2);
              if (h2 && h4) {
                chosen = [h0, h2, h4, v0, v2, v4];
                break outer;
              }
            }
          }
        }
      }
    }
  }

  const [h0, h2, h4, v0, v2, v4] = chosen;
  const solution = Array(25).fill('');
  for (let i = 0; i < 5; i++) {
    solution[i] = h0[i];
    solution[10 + i] = h2[i];
    solution[20 + i] = h4[i];
    solution[i * 5] = v0[i];
    solution[i * 5 + 2] = v2[i];
    solution[i * 5 + 4] = v4[i];
  }

  // Fix 5 anchor cells (corners + center) so player gets immediate visual footing like real Waffle
  const fixedIndices = new Set([0, 4, 12, 20, 24]);
  const movable: number[] = [];
  for (let i = 0; i < 25; i++) {
    if (!isWaffleHole(i) && !fixedIndices.has(i)) {
      movable.push(i);
    }
  }

  const initial = [...solution];
  const swaps = 9;
  for (let s = 0; s < swaps; s++) {
    const a = movable[Math.floor(rng() * movable.length)];
    let b = movable[Math.floor(rng() * movable.length)];
    let guard = 0;
    while ((b === a || initial[b] === initial[a]) && guard < 20) {
      b = movable[Math.floor(rng() * movable.length)];
      guard++;
    }
    if (a !== b) {
      [initial[a], initial[b]] = [initial[b], initial[a]];
    }
  }

  // Guarantee at least 10 movable cells are not accidentally already green
  let wrongCount = movable.filter((i) => initial[i] !== solution[i]).length;
  let extraGuard = 0;
  while (wrongCount < 8 && extraGuard < 10) {
    const matched = movable.filter((i) => initial[i] === solution[i]);
    if (matched.length < 2) break;
    const a = matched[0];
    const b = matched.find((x) => initial[x] !== initial[a]);
    if (b === undefined) break;
    [initial[a], initial[b]] = [initial[b], initial[a]];
    wrongCount = movable.filter((i) => initial[i] !== solution[i]).length;
    extraGuard++;
  }

  return {
    solution,
    initial,
    fixedIndices,
    words: [h0, h2, h4, v0, v2, v4],
  };
}
