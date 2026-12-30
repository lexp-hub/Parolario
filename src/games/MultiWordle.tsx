import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { evaluateGuess, getKeyboardStates, pickUnique } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

type VariantCount = 2 | 4 | 8 | 16;

const VARIANT_META: Record<VariantCount, { label: string; maxGuesses: number }> = {
  2: { label: 'Dordle (2×)', maxGuesses: 7 },
  4: { label: 'Quordle (4×)', maxGuesses: 9 },
  8: { label: 'Octordle (8×)', maxGuesses: 13 },
  16: { label: 'Sedecordle (16×)', maxGuesses: 21 },
};

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const MultiWordle: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [count, setCount] = useState<VariantCount>(4);
  const [roundKey, setRoundKey] = useState(0);

  const targets = useMemo(() => pickUnique(COMMON_5, count), [count, roundKey]);
  const maxGuesses = VARIANT_META[count].maxGuesses;

  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [solvedAt, setSolvedAt] = useState<(number | null)[]>(() => Array(count).fill(null));
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setGuesses([]);
    setCurrent('');
    setSolvedAt(Array(count).fill(null));
    setFinished(false);
  }, [count, roundKey]);

  const evalsPerBoard = useMemo(() => {
    return targets.map((target, bIdx) => {
      const limit = solvedAt[bIdx] !== null ? solvedAt[bIdx]! + 1 : guesses.length;
      return guesses.slice(0, limit).map((g) => evaluateGuess(g, target));
    });
  }, [targets, guesses, solvedAt]);

  const multiStates = useMemo(() => {
    const perBoardMaps = targets.map((_, bIdx) => {
      const limit = solvedAt[bIdx] !== null ? solvedAt[bIdx]! + 1 : guesses.length;
      return getKeyboardStates(guesses.slice(0, limit), evalsPerBoard[bIdx]);
    });
    const out: Record<string, LetterState[]> = {};
    for (let code = 65; code <= 90; code++) {
      const ch = String.fromCharCode(code);
      out[ch] = perBoardMaps.map((m) => m[ch] ?? 'empty');
    }
    return out;
  }, [targets, guesses, evalsPerBoard, solvedAt]);

  const onKey = useCallback(
    (k: string) => {
      if (finished) return;
      if (current.length < 5) {
        setCurrent((p) => p + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [finished, current.length, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (finished) return;
    setCurrent((p) => p.slice(0, -1));
  }, [finished]);

  const onEnter = useCallback(() => {
    if (finished) return;
    if (current.length < 5) {
      onToast('Servono 5 lettere');
      playSoftError(settings.soundEnabled);
      return;
    }
    if (!isValidWord(current, 5)) {
      onToast('Parola non presente nel dizionario');
      playSoftError(settings.soundEnabled);
      return;
    }

    const rowIdx = guesses.length;
    const nextGuesses = [...guesses, current];
    const nextSolved = solvedAt.map((prev, bIdx) =>
      prev !== null ? prev : current === targets[bIdx] ? rowIdx : null
    );

    const newlySolved = nextSolved.filter((v, i) => v === rowIdx && solvedAt[i] === null).length;
    setGuesses(nextGuesses);
    setSolvedAt(nextSolved);
    setCurrent('');

    const allSolved = nextSolved.every((v) => v !== null);
    if (allSolved) {
      setFinished(true);
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, maxGuesses - nextGuesses.length + 1);
      onToast(`Tutte le ${count} parole trovate!`);
    } else if (nextGuesses.length >= maxGuesses) {
      setFinished(true);
      playSoftError(settings.soundEnabled);
      onFinish(false);
    } else if (newlySolved > 0) {
      playSoftSuccess(settings.soundEnabled);
      onToast(newlySolved === 1 ? 'Una griglia completata!' : `${newlySolved} griglie completate!`);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [finished, current, guesses, solvedAt, targets, maxGuesses, count, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  const solvedCount = solvedAt.filter((v) => v !== null).length;

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Multi-Parola</h1>
          <span className="chip chip-secondary">
            {solvedCount}/{count} risolte · {guesses.length}/{maxGuesses}
          </span>
        </div>

        <div className="game-controls">
          <div className="segmented">
            {([2, 4, 8, 16] as VariantCount[]).map((c) => (
              <button
                key={c}
                type="button"
                className={`segmented-item ${count === c ? 'active' : ''}`}
                onClick={() => setCount(c)}
              >
                {VARIANT_META[c].label}
              </button>
            ))}
          </div>

          <button className="btn-pill btn-surface btn-sm" onClick={() => setRoundKey((k) => k + 1)}>
            <RotateCcw size={14} /> Nuova
          </button>
        </div>
      </div>

      {!finished && (
        <div className="info-banner">
          Parola in corso:{' '}
          <strong style={{ letterSpacing: '0.18em', fontSize: '1.05rem', color: 'var(--primary)' }}>
            {current.padEnd(5, '·')}
          </strong>
        </div>
      )}

      {finished && (
        <div className="info-banner">
          <span>
            {solvedCount === count
              ? `🎉 Vittoria! Hai risolto tutte le ${count} griglie!`
              : `Hai risolto ${solvedCount}/${count} griglie.`}
          </span>
          <button className="btn-pill btn-primary btn-sm" onClick={() => setRoundKey((k) => k + 1)}>
            <RotateCcw size={14} /> Gioca ancora
          </button>
        </div>
      )}

      <div className={`multi-grids cols-${count}`}>
        {targets.map((target, bIdx) => {
          const solved = solvedAt[bIdx] !== null;
          const failed = finished && !solved;
          const bEvals = evalsPerBoard[bIdx];

          return (
            <div key={bIdx} className={`mini-board-card ${solved ? 'solved' : failed ? 'failed' : ''}`}>
              <div className="mini-board-head">
                <span>Griglia {bIdx + 1}</span>
                <span>{solved ? `✓ ${solvedAt[bIdx]! + 1}` : failed ? target : '·····'}</span>
              </div>
              <div className="mini-grid">
                {Array.from({ length: maxGuesses }).map((_, r) => {
                  const isSub = r < bEvals.length;
                  const isCur = !solved && !finished && r === guesses.length;
                  const word = isSub ? guesses[r] : isCur ? current : '';
                  const ev = isSub ? bEvals[r] : undefined;
                  return (
                    <div key={r} className="mini-row">
                      {Array.from({ length: 5 }).map((__, c) => (
                        <div key={c} className={`mini-tile ${ev?.[c] ?? ''}`}>
                          {word[c] ?? ''}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Keyboard
        onKey={onKey}
        onEnter={onEnter}
        onBackspace={onBackspace}
        multiStates={multiStates}
        disabled={finished}
      />
    </div>
  );
};
