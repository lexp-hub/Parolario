export type LetterState = 'correct' | 'present' | 'absent' | 'empty';

export type NavSection = 'home' | 'parole' | 'ladder' | 'snake';

export type ParoleFlavorId =
  | 'classic'
  | 'word500'
  | 'multi'
  | 'absurdle'
  | 'fibble'
  | 'antiwordle'
  | 'weaver'
  | 'speed'
  | 'waffle'
  | 'nerdle';

export type GameId = 'home' | 'ladder' | 'snake' | ParoleFlavorId;

export type PaletteId = 'nord' | 'macchiato' | 'frappe' | 'latte' | 'pesca' | 'cielo';

export interface UserSettings {
  palette: PaletteId;
  highContrast: boolean;
  hardMode: boolean;
  soundEnabled: boolean;
}

export interface GameStatEntry {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  bestScore?: number;
}

export interface AllStats {
  games: Partial<Record<Exclude<GameId, 'home'>, GameStatEntry>>;
  ladderCompletedIds: string[];
  snakeCompletedIds: string[];
  dailyCompletedKeys: string[];
}

export interface LadderTheme {
  id: string;
  title: string;
  emoji: string;
  hint: string;
  aliases: string[];
  words: [string, string, string, string, string];
}

export interface SnakeTheme {
  id: string;
  title: string;
  clue: string;
  rows: number;
  cols: number;
  spangram: string;
  words: string[];
}
