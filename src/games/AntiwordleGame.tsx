import React, { useCallback, useMemo, useState } from 'react';
import { Flag, Repeat2, RotateCcw } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { evaluateGuess, getKeyboardStates, pickRandom, validateHardMode } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const AntiwordleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [target, setTarget] = useState(() => pickRandom(COMMON_5));
  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [ended, setEnded] = useState(false);

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const lockedKeys = useMemo(() => {
    const s = new Set<string>();
    for (const [ch, st] of Object.entries(kbStates)) {
      if (st === 'absent') s.add(ch);
    }
    return s;
  }, [kbStates]);

  const constraints = useMemo(() => {
    const fixed: Record<number, string> = {};
    const required = new Set<string>();
    for (let r = 0; r < guesses.length; r++) {
      for (let i = 0; i < 5; i++) {
        if (evals[r][i] === 'correct') fixed[i] = guesses[r][i];
        if (evals[r][i] === 'present') required.add(guesses[r][i]);
      }
    }
    return { fixed, required: Array.from(required) };
  }, [guesses, evals]);

  const reset = () => {
    setTarget(pickRandom(COMMON_5));
    setGuesses([]);
    setEvals([]);
    setCurrent('');
    setEnded(false);
  };

  const onKey = useCallback(
    (k: string) => {
      if (ended || lockedKeys.has(k)) return;
      if (current.length < 5) {
        setCurrent((p) => p + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [ended, lockedKeys, current.length, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (ended) return;
    setCurrent((p) => p.slice(0, -1));
  }, [ended]);

  const onEnter = useCallback(() => {
    if (ended) return;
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
    if (guesses.includes(current)) {
      onToast('Hai già usato questa parola');
      playSoftError(settings.soundEnabled);
      return;
    }
    for (const ch of current) {
      if (lockedKeys.has(ch)) {
        onToast(`La lettera ${ch} è bloccata (grigia)`);
        playSoftError(settings.soundEnabled);
        return;
      }
    }
    const hardErr = validateHardMode(current, guesses, evals);
    if (hardErr) {
      onToast(hardErr);
      playSoftError(settings.soundEnabled);
      return;
    }

    const ev = evaluateGuess(current, target);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, ev];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCurrent('');

    if (current === target) {
      setEnded(true);
      playSoftSuccess(settings.soundEnabled);
      if (nextGuesses.length >= 6) onCelebrate();
      onFinish(nextGuesses.length >= 5, nextGuesses.length);
      onToast(`Oh no! Hai trovato la parola al turno ${nextGuesses.length}!`);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [ended, current, guesses, evals, lockedKeys, target, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Contrario</h1>
          <span className="chip chip-secondary">
            <Repeat2 size={13} /> Evita la parola!
          </span>
        </div>

        <div className="game-controls">
          <span className="chip chip-primary">
            Turni sopravvissuti: <strong>{ended ? guesses.length - (guesses[guesses.length - 1] === target ? 1 : 0) : guesses.length}</strong>
          </span>
          {!ended && (
            <button
              className="btn-pill btn-surface btn-sm"
              onClick={() => {
                setEnded(true);
                onFinish(guesses.length >= 5, guesses.length);
              }}
            >
              <Flag size={14} /> Scopri parola
            </button>
          )}
          <button className="btn-pill btn-surface btn-sm" onClick={reset}>
            <RotateCcw size={14} /> Nuova
          </button>
        </div>
      </div>

      <div className="info-banner" style={{ maxWidth: 520 }}>
        {!ended ? (
          <span>
            Resisti il più possibile! Le grigie sono <strong>bloccate</strong>, le gialle vanno <strong>riusate</strong>, le verdi restano <strong>fisse</strong>.
          </span>
        ) : (
          <span>
            La parola vietata era <strong>{target}</strong>! Sei durato <strong>{guesses.length}</strong> turni.
          </span>
        )}
      </div>

      {(Object.keys(constraints.fixed).length > 0 || constraints.required.length > 0) && !ended && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {Object.entries(constraints.fixed).map(([idx, ch]) => (
            <span key={idx} className="chip" style={{ background: 'var(--tile-correct)', color: 'var(--on-tile-colored)' }}>
              Pos {Number(idx) + 1}: {ch}
            </span>
          ))}
          {constraints.required.map((ch) => (
            <span key={ch} className="chip" style={{ background: 'var(--tile-present)', color: 'var(--on-tile-colored)' }}>
              Usa {ch}
            </span>
          ))}
        </div>
      )}

      <div className="board" style={{ maxHeight: '44dvh', overflowY: 'auto', padding: '6px 12px', '--tile-size': 'clamp(44px, 11vw, 54px)' } as React.CSSProperties}>
        {guesses.map((g, r) => (
          <div key={r} className="board-row">
            {g.split('').map((ch, c) => (
              <div key={c} className={`tile ${evals[r][c]}`}>
                {ch}
              </div>
            ))}
          </div>
        ))}
        {!ended && (
          <div className="board-row">
            {Array.from({ length: 5 }).map((_, c) => (
              <div key={c} className={`tile ${current[c] ? 'filled' : ''}`}>
                {current[c] ?? ''}
              </div>
            ))}
          </div>
        )}
      </div>

      <Keyboard
        onKey={onKey}
        onEnter={onEnter}
        onBackspace={onBackspace}
        letterStates={kbStates}
        lockedKeys={lockedKeys}
        disabled={ended}
      />
    </div>
  );
};
