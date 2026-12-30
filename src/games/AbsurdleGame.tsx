import React, { useCallback, useMemo, useState } from 'react';
import { Flag, RotateCcw, Swords } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { stepAbsurdle } from '../utils/absurdleEngine';
import { getKeyboardStates } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const AbsurdleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [candidates, setCandidates] = useState<string[]>(COMMON_5);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'gaveup'>('playing');

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const reset = () => {
    setCandidates(COMMON_5);
    setGuesses([]);
    setEvals([]);
    setCurrent('');
    setStatus('playing');
  };

  const onKey = useCallback(
    (k: string) => {
      if (status !== 'playing') return;
      if (current.length < 5) {
        setCurrent((p) => p + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [status, current.length, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (status !== 'playing') return;
    setCurrent((p) => p.slice(0, -1));
  }, [status]);

  const onEnter = useCallback(() => {
    if (status !== 'playing') return;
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

    const res = stepAbsurdle(current, candidates);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, res.pattern];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCandidates(res.nextCandidates);
    setCurrent('');

    if (res.solved) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, Math.max(1, 20 - nextGuesses.length));
      onToast(`Messo all’angolo in ${nextGuesses.length} tentativi!`);
    } else if (res.nextCandidates.length === 1) {
      playSoftTap(settings.soundEnabled);
      onToast('È rimasta una sola parola: hai quasi vinto!');
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [status, current, candidates, guesses, evals, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  const giveUp = () => {
    setStatus('gaveup');
    playSoftError(settings.soundEnabled);
    onFinish(false);
  };

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Assurdle</h1>
          <span className="chip chip-tertiary">
            <Swords size={13} /> Avversariale
          </span>
        </div>

        <div className="game-controls">
          <span className="chip chip-secondary">
            Parole possibili: <strong>{candidates.length}</strong>
          </span>
          {status === 'playing' && (
            <button className="btn-pill btn-surface btn-sm" onClick={giveUp}>
              <Flag size={14} /> Mi arrendo
            </button>
          )}
          <button className="btn-pill btn-surface btn-sm" onClick={reset}>
            <RotateCcw size={14} /> Ricomincia
          </button>
        </div>
      </div>

      <div className="info-banner" style={{ maxWidth: 520 }}>
        {status === 'playing' && (
          <span>
            {candidates.length === 1
              ? '🔥 Il computer è con le spalle al muro: resta 1 sola parola!'
              : guesses.length === 0
              ? 'Il computer cambia parola ad ogni turno per resistere il più possibile.'
              : `Tentativo ${guesses.length} · Il pool è sceso a ${candidates.length} parole.`}
          </span>
        )}
        {status === 'won' && (
          <span>
            🎉 Incastro perfetto! Hai costretto Assurdle a cedere su <strong>{guesses[guesses.length - 1]}</strong> in {guesses.length} mosse!
          </span>
        )}
        {status === 'gaveup' && (
          <span>
            Una delle parole ancora valide era <strong>{candidates[0]}</strong> ({candidates.length} superstiti).
          </span>
        )}
      </div>

      <div className="board" style={{ maxHeight: '46dvh', overflowY: 'auto', padding: '6px 12px', '--tile-size': 'clamp(44px, 11vw, 54px)' } as React.CSSProperties}>
        {guesses.map((g, r) => (
          <div key={r} className="board-row">
            {g.split('').map((ch, c) => (
              <div key={c} className={`tile ${evals[r][c]} flip`} style={{ animationDelay: `${c * 55}ms` }}>
                {ch}
              </div>
            ))}
          </div>
        ))}
        {status === 'playing' && (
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
        disabled={status !== 'playing'}
      />
    </div>
  );
};
