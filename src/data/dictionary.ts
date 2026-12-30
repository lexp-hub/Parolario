import rawDictionary from './dictionary.json';

const rawMap = rawDictionary as Record<string, string>;

const wordLists: Record<number, string[]> = {};
const wordSets: Record<number, Set<string>> = {};

for (const key of Object.keys(rawMap)) {
  const len = Number(key);
  const list = rawMap[key] ? rawMap[key].split(' ') : [];
  wordLists[len] = list;
  wordSets[len] = new Set(list);
}

export function normalizeItalian(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export function isValidWord(word: string, length?: number): boolean {
  const clean = normalizeItalian(word);
  if (!clean) return false;
  if (length !== undefined) {
    if (clean.length !== length) return false;
    return wordSets[length]?.has(clean) ?? false;
  }
  return wordSets[clean.length]?.has(clean) ?? false;
}

export function getValidWordsOfLength(length: number): string[] {
  return wordLists[length] ?? [];
}

export function getDictionaryCount(length: number): number {
  return wordLists[length]?.length ?? 0;
}
