import React, { useCallback, useMemo, useState } from 'react';
import { Lightbulb, Link2, RotateCcw, Undo2 } from 'lucide-react';
import { COMMON_4 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { UserSettings } from '../types/game';
import { findShortestWeaverPath, generateWeaverPuzzle, isOneLetterDiff } from '../utils/weaverEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const WeaverGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [puzzle, setPuzzle] = useState(() => generateWeaverPuzzle(COMMON_4));
  const [chain, setChain] = useState<string[]>([puzzle.start]);
  const [current, setCurrent] = useState('');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won'>('playing');
  const [shake, setShake] = useState(false);

  const lastWord = chain[chain.length - 1];
  const optimalSteps = puzzle.optimalPath.length - 1;
  const currentSteps = chain.length - 1;

  const newPuzzle = () => {
    const p = generateWeaverPuzzle(COMMON_4);
    setPuzzle(p);
    setChain([p.start]);
    setCurrent('');
    setHintsUsed(0);
    setStatus('playing');
  };

  const triggerShake = useCallback(() => {
    setShake(true);
    playSoftError(settings.soundEnabled);
    setTimeout(() => setShake(false), 450);
  }, [settings.soundEnabled]);

  const onKey = useCallback(
    (k: string) => {
      if (status !== 'playing') return;
      if (current.length < 4) {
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
    if (current.length < 4) {
      onToast('Inserisci 4 lettere');
      triggerShake();
      return;
    }
    if (!isOneLetterDiff(lastWord, current)) {
      onToast(`Cambia esattamente una lettera da ${lastWord}`);
      triggerShake();
      return;
    }
    if (!isValidWord(current, 4)) {
      onToast('Parola italiana non valida');
      triggerShake();
      return;
    }
    if (chain.includes(current)) {
      onToast('Hai già usato questa parola');
      triggerShake();
      return;
    }

    const nextChain = [...chain, current];
    setChain(nextChain);
    setCurrent('');

    if (current === puzzle.goal) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      const steps = nextChain.length - 1;
      const score = Math.max(10, 100 - Math.max(0, steps - optimalSteps) * 15 - hintsUsed * 10);
      onFinish(true, score);
      onToast(
        steps <= optimalSteps
          ? `Perfetto! Percorso ottimale in ${steps} passi!`
          : `Completata in ${steps} passi (ottimale: ${optimalSteps})`
      );
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [status, current, lastWord, chain, puzzle.goal, optimalSteps, hintsUsed, settings.soundEnabled, onToast, triggerShake, onCelebrate, onFinish]);

  const undoStep = () => {
    if (chain.length <= 1 || status !== 'playing') return;
    setChain((c) => c.slice(0, -1));
    playSoftTap(settings.soundEnabled);
  };

  const giveHint = () => {
    if (status !== 'playing') return;
    const path = findShortestWeaverPath(lastWord, puzzle.goal);
    if (!path || path.length < 2) return;
    setHintsUsed((h) => h + 1);
    const nextStep = path[1];
    onToast(`Prossimo passo consigliato: ${nextStep}`);
    setCurrent(nextStep);
    playSoftTap(settings.soundEnabled);
  };

  const kbStates = useMemo(() => ({}), []);

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Catena</h1>
          <span className="chip chip-primary">
            <Link2 size={13} /> 1 lettera alla volta
          </span>
        </div>

        <div className="game-controls">
          <span className="chip chip-secondary">
            Passi: <strong>{currentSteps}</strong> · Ottimale: <strong>{optimalSteps}</strong>
          </span>
          {status === 'playing' && chain.length > 1 && (
            <button className="btn-pill btn-surface btn-sm" onClick={undoStep}>
              <Undo2 size={14} /> Indietro
            </button>
          )}
          {status === 'playing' && (
            <button className="btn-pill btn-tonal btn-sm" onClick={giveHint}>
              <Lightbulb size={14} /> Indizio
            </button>
          )}
          <button className="btn-pill btn-surface btn-sm" onClick={newPuzzle}>
            <RotateCcw size={14} /> Nuova
          </button>
        </div>
      </div>

      <div className="info-banner">
        Trasforma <strong>{puzzle.start}</strong> in <strong>{puzzle.goal}</strong> cambiando una sola lettera per parola.
      </div>

      <div className="board" style={{ '--tile-size': 'clamp(44px, 12vw, 56px)' } as React.CSSProperties}>
        {/* Chain played so far */}
        {chain.map((w, r) => (
          <div key={`${r}-${w}`} className="board-row">
            {w.split('').map((ch, c) => {
              const matchesGoal = ch === puzzle.goal[c];
              return (
                <div
                  key={c}
                  className={`tile ${matchesGoal ? 'correct' : 'w500-submitted'}`}
                  style={{ cursor: 'default' }}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        ))}

        {/* Current input row */}
        {status === 'playing' && (
          <div className={`board-row ${shake ? 'shake' : ''}`}>
            {Array.from({ length: 4 }).map((_, c) => (
              <div key={c} className={`tile ${current[c] ? 'filled' : ''}`}>
                {current[c] ?? ''}
              </div>
            ))}
          </div>
        )}

        {/* Goal word */}
        {status === 'playing' && (
          <>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
              TRAGUARDO
            </span>
            <div className="board-row">
              {puzzle.goal.split('').map((ch, c) => (
                <div key={c} className="tile correct" style={{ opacity: 0.78 }}>
                  {ch}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {status === 'won' && (
        <div className="info-banner">
          <span>
            🎉 Catena completata in <strong>{currentSteps}</strong> passi! (Percorso ottimale: {optimalSteps})
          </span>
          <button className="btn-pill btn-primary btn-sm" onClick={newPuzzle}>
            <RotateCcw size={14} /> Prossima Catena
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
