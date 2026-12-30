import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Copy, Infinity as InfinityIcon, RotateCcw } from 'lucide-react';
import { M3Switch } from '../components/M3Shapes';
import { COMMON_4, COMMON_5, COMMON_6, COMMON_7 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import {
  evaluateGuess,
  formatShareGrid,
  getDailySeed,
  getKeyboardStates,
  getTodayKey,
  mulberry32,
  pickRandom,
  validateHardMode,
} from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const POOLS: Record<number, string[]> = {
  4: COMMON_4,
  5: COMMON_5,
  6: COMMON_6,
  7: COMMON_7,
};

const MAX_ROWS = 6;

interface GameProps {
  settings: UserSettings;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number, dailyKey?: string) => void;
  onCelebrate: () => void;
}

export const ClassicWordle: React.FC<GameProps> = ({
  settings,
  onUpdateSettings,
  onToast,
  onFinish,
  onCelebrate,
}) => {
  const [length, setLength] = useState<4 | 5 | 6 | 7>(5);
  const [mode, setMode] = useState<'infinite' | 'daily'>('infinite');
  const [roundKey, setRoundKey] = useState(0);

  const target = useMemo(() => {
    const pool = POOLS[length];
    if (mode === 'daily') {
      const rng = mulberry32(getDailySeed(`classic-${length}`));
      return pickRandom(pool, rng);
    }
    return pickRandom(pool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, mode, roundKey]);

  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shakeRow, setShakeRow] = useState(false);

  const resetBoard = useCallback(() => {
    setGuesses([]);
    setEvals([]);
    setCurrent('');
    setStatus('playing');
    setShakeRow(false);
  }, []);

  useEffect(() => {
    resetBoard();
  }, [length, mode, roundKey, resetBoard]);

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const triggerShake = useCallback(() => {
    setShakeRow(true);
    playSoftError(settings.soundEnabled);
    setTimeout(() => setShakeRow(false), 450);
  }, [settings.soundEnabled]);

  const onKey = useCallback(
    (k: string) => {
      if (status !== 'playing') return;
      if (current.length < length) {
        setCurrent((prev) => prev + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [status, current.length, length, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (status !== 'playing') return;
    setCurrent((prev) => prev.slice(0, -1));
  }, [status]);

  const onEnter = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length < length) {
      onToast(`Servono ${length} lettere`);
      triggerShake();
      return;
    }
    if (!isValidWord(current, length)) {
      onToast('Parola non presente nel dizionario italiano');
      triggerShake();
      return;
    }
    if (settings.hardMode) {
      const hardErr = validateHardMode(current, guesses, evals);
      if (hardErr) {
        onToast(hardErr);
        triggerShake();
        return;
      }
    }

    const ev = evaluateGuess(current, target);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, ev];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCurrent('');

    const dailyId = mode === 'daily' ? `classic-${length}-${getTodayKey()}` : undefined;
    if (current === target) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, MAX_ROWS - nextGuesses.length + 1, dailyId);
      onToast(nextGuesses.length === 1 ? 'Incredibile! Al primo colpo!' : `Bravissimo! In ${nextGuesses.length} tentativi`);
    } else if (nextGuesses.length >= MAX_ROWS) {
      setStatus('lost');
      playSoftError(settings.soundEnabled);
      onFinish(false, undefined, dailyId);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [
    status,
    current,
    length,
    settings.hardMode,
    settings.soundEnabled,
    guesses,
    evals,
    target,
    mode,
    onToast,
    triggerShake,
    onCelebrate,
    onFinish,
  ]);

  const handleCopy = () => {
    const label = mode === 'daily' ? `Parolario Classico ${getTodayKey()}` : `Parolario Classico (${length} lettere)`;
    const text = formatShareGrid(
      label,
      evals,
      status === 'won' ? `${guesses.length}/${MAX_ROWS}` : `X/${MAX_ROWS}`,
      settings.highContrast
    );
    navigator.clipboard?.writeText(text).then(
      () => onToast('Risultato copiato!'),
      () => onToast('Impossibile copiare negli appunti')
    );
  };

  const tileSize = length === 7 ? 'clamp(36px, 9.5vw, 50px)' : length === 6 ? 'clamp(40px, 10.5vw, 54px)' : 'clamp(46px, 12vw, 58px)';

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Parola Classica</h1>
          <span className="chip chip-primary">{length} lettere</span>
        </div>

        <div className="game-controls">
          <div className="segmented" aria-label="Lunghezza parola">
            {([4, 5, 6, 7] as const).map((len) => (
              <button
                key={len}
                type="button"
                className={`segmented-item ${length === len ? 'active' : ''}`}
                onClick={() => setLength(len)}
              >
                {len}
              </button>
            ))}
          </div>

          <div className="segmented" aria-label="Modalità">
            <button
              type="button"
              className={`segmented-item ${mode === 'infinite' ? 'active' : ''}`}
              onClick={() => setMode('infinite')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <InfinityIcon size={14} /> Infinita
            </button>
            <button
              type="button"
              className={`segmented-item ${mode === 'daily' ? 'active' : ''}`}
              onClick={() => setMode('daily')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <Calendar size={14} /> Giorno
            </button>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--surface)',
              padding: '4px 6px 4px 14px',
              borderRadius: 9999,
              fontSize: '0.82rem',
              fontWeight: 500,
            }}
            title="Modalità difficile: devi riusare tutti gli indizi trovati"
          >
            <span>Difficile</span>
            <M3Switch
              checked={settings.hardMode}
              onToggle={() => onUpdateSettings({ hardMode: !settings.hardMode })}
              label="Modalità Difficile"
            />
          </div>
        </div>
      </div>

      <div className="board" style={{ '--tile-size': tileSize } as React.CSSProperties}>
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const isSubmitted = r < guesses.length;
          const isCurrent = r === guesses.length && status === 'playing';
          const word = isSubmitted ? guesses[r] : isCurrent ? current : '';
          const rowEval = isSubmitted ? evals[r] : undefined;

          return (
            <div key={r} className={`board-row ${isCurrent && shakeRow ? 'shake' : ''}`}>
              {Array.from({ length }).map((__, c) => {
                const ch = word[c] ?? '';
                const st = rowEval?.[c] ?? 'empty';
                const classes = ['tile'];
                if (st !== 'empty') classes.push(st, 'flip');
                else if (ch) classes.push('filled');
                if (status === 'won' && r === guesses.length - 1) classes.push('win-bounce');

                return (
                  <div
                    key={c}
                    className={classes.join(' ')}
                    style={{ animationDelay: isSubmitted ? `${c * 65}ms` : undefined }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div className="info-banner" style={{ width: '100%', maxWidth: 460 }}>
          <span>
            {status === 'won' ? (
              <>
                🎉 Hai trovato <strong>{target}</strong> in {guesses.length}/{MAX_ROWS}!
              </>
            ) : (
              <>
                La parola segreta era <strong>{target}</strong>.
              </>
            )}
          </span>
          <button className="btn-pill btn-tonal btn-sm" onClick={handleCopy}>
            <Copy size={14} /> Copia
          </button>
          <button
            className="btn-pill btn-primary btn-sm"
            onClick={() => {
              if (mode === 'daily') setMode('infinite');
              setRoundKey((k) => k + 1);
            }}
          >
            <RotateCcw size={14} /> Nuova Parola
          </button>
        </div>
      )}

      <Keyboard
        onKey={onKey}
        onEnter={onEnter}
        onBackspace={onBackspace}
        letterStates={kbStates}
        disabled={status !== 'playing'}
      />
    </div>
  );
};
