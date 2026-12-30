import { getValidWordsOfLength } from '../data/dictionary';

let cachedAdj: Map<string, string[]> | null = null;

function buildAdjacencyMap(): Map<string, string[]> {
  if (cachedAdj) return cachedAdj;
  const words = getValidWordsOfLength(4);
  const buckets = new Map<string, string[]>();

  for (const w of words) {
    for (let i = 0; i < 4; i++) {
      const pattern = `${w.slice(0, i)}_${w.slice(i + 1)}`;
      let list = buckets.get(pattern);
      if (!list) {
        list = [];
        buckets.set(pattern, list);
      }
      list.push(w);
    }
  }

  const adj = new Map<string, string[]>();
  for (const w of words) {
    const neighbors = new Set<string>();
    for (let i = 0; i < 4; i++) {
      const pattern = `${w.slice(0, i)}_${w.slice(i + 1)}`;
      const list = buckets.get(pattern);
      if (!list) continue;
      for (const n of list) {
        if (n !== w) neighbors.add(n);
      }
    }
    adj.set(w, Array.from(neighbors));
  }

  cachedAdj = adj;
  return adj;
}

export function isOneLetterDiff(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diffs = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diffs++;
      if (diffs > 1) return false;
    }
  }
  return diffs === 1;
}

export function findShortestWeaverPath(start: string, goal: string): string[] | null {
  if (start === goal) return [start];
  const adj = buildAdjacencyMap();
  if (!adj.has(start) || !adj.has(goal)) return null;

  const queue: string[] = [start];
  const prev = new Map<string, string | null>([[start, null]]);

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const neighbors = adj.get(cur);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (prev.has(next)) continue;
      prev.set(next, cur);
      if (next === goal) {
        const path: string[] = [];
        let node: string | null = next;
        while (node !== null) {
          path.push(node);
          node = prev.get(node) ?? null;
        }
        return path.reverse();
      }
      queue.push(next);
    }
  }

  return null;
}

export interface WeaverPuzzle {
  start: string;
  goal: string;
  optimalPath: string[];
}

export function generateWeaverPuzzle(
  common4: string[],
  rng: () => number = Math.random
): WeaverPuzzle {
  const adj = buildAdjacencyMap();
  const validCommon = common4.filter((w) => w.length === 4 && (adj.get(w)?.length ?? 0) >= 2);

  for (let attempt = 0; attempt < 200; attempt++) {
    const start = validCommon[Math.floor(rng() * validCommon.length)];
    // BFS walk outward to find candidates at distance 3..5
    const dist = new Map<string, number>([[start, 0]]);
    const parent = new Map<string, string | null>([[start, null]]);
    const queue: string[] = [start];
    const goodGoals: string[] = [];
    const commonSet = new Set(validCommon);

    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const d = dist.get(cur)!;
      if (d >= 5) continue;
      const neighbors = adj.get(cur) ?? [];
      for (const nxt of neighbors) {
        if (dist.has(nxt)) continue;
        dist.set(nxt, d + 1);
        parent.set(nxt, cur);
        queue.push(nxt);
        if (d + 1 >= 3 && d + 1 <= 5 && commonSet.has(nxt)) {
          goodGoals.push(nxt);
        }
      }
    }

    if (goodGoals.length > 0) {
      const goal = goodGoals[Math.floor(rng() * goodGoals.length)];
      const path: string[] = [];
      let node: string | null = goal;
      while (node !== null) {
        path.push(node);
        node = parent.get(node) ?? null;
      }
      return {
        start,
        goal,
        optimalPath: path.reverse(),
      };
    }
  }

  return {
    start: 'CASA',
    goal: 'MARE',
    optimalPath: findShortestWeaverPath('CASA', 'MARE') ?? ['CASA', 'CARA', 'CERA', 'MERA', 'MARE'],
  };
}
