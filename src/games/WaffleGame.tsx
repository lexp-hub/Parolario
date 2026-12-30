import React, { useMemo, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { UserSettings } from '../types/game';
import { evaluateWaffleColors, generateWaffle, isWaffleHole, isWaffleSolved } from '../utils/waffleEngine';
import { playSoftError, playSoftSuccess, playSoftSwap, playSoftTap } from '../utils/sound';

const MAX_SWAPS = 15;

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const WaffleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [roundKey, setRoundKey] = useState(0);
  const puzzle = useMemo(() => generateWaffle(COMMON_5), [roundKey]);

  const [grid, setGrid] = useState<string[]>(puzzle.initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [swapsLeft, setSwapsLeft] = useState(MAX_SWAPS);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const resetNew = () => {
    const next = roundKey + 1;
    setRoundKey(next);
  };

  React.useEffect(() => {
    setGrid(puzzle.initial);
    setSelected(null);
    setSwapsLeft(MAX_SWAPS);
    setStatus('playing');
  }, [puzzle]);

  const colors = useMemo(() => evaluateWaffleColors(grid, puzzle.solution), [grid, puzzle.solution]);

  const handleTileClick = (idx: number) => {
    if (status !== 'playing' || isWaffleHole(idx) || puzzle.fixedIndices.has(idx)) return;
    if (selected === null) {
      setSelected(idx);
      playSoftTap(settings.soundEnabled);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }

    const next = [...grid];
    [next[selected], next[idx]] = [next[idx], next[selected]];
    const nextSwaps = swapsLeft - 1;
    setGrid(next);
    setSelected(null);
    setSwapsLeft(nextSwaps);

    if (isWaffleSolved(next, puzzle.solution)) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      const stars = Math.max(1, Math.min(5, nextSwaps + 1));
      onFinish(true, stars);
      onToast(`Cialda completata! ${stars} stelle!`);
    } else if (nextSwaps <= 0) {
      setStatus('lost');
      playSoftError(settings.soundEnabled);
      onFinish(false);
    } else {
      playSoftSwap(settings.soundEnabled);
    }
  };

  const starsEarned = status === 'won' ? Math.max(1, Math.min(5, swapsLeft + 1)) : 0;

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Cialda</h1>
          <span className="chip chip-gold">6 parole incrociate</span>
        </div>

        <div className="game-controls">
          <span className="chip chip-primary">
            Scambi rimasti: <strong>{swapsLeft}</strong>
          </span>
          <button className="btn-pill btn-surface btn-sm" onClick={resetNew}>
            <RotateCcw size={14} /> Nuova Cialda
          </button>
        </div>
      </div>

      <div className="info-banner" style={{ maxWidth: 480 }}>
        {status === 'playing' && (
          <span>
            Tocca due tessere per scambiarle. Ricomponi tutte le <strong>6 parole</strong> entro {MAX_SWAPS} scambi!
          </span>
        )}
        {status === 'won' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            🎉 Perfetto!
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={18}
                fill={i < starsEarned ? 'var(--gold)' : 'transparent'}
                color="var(--gold)"
              />
            ))}
            <span>({swapsLeft} scambi avanzati)</span>
          </span>
        )}
        {status === 'lost' && (
          <span>
            Scambi finiti! Parole: <strong>{puzzle.words.slice(0, 3).join(' · ')}</strong>
          </span>
        )}
      </div>

      <div className="waffle-grid" role="grid" aria-label="Griglia Cialda 5 per 5">
        {Array.from({ length: 25 }).map((_, idx) => {
          if (isWaffleHole(idx)) {
            return <div key={idx} className="waffle-hole" aria-hidden="true" />;
          }
          const isFixed = puzzle.fixedIndices.has(idx);
          const isSel = selected === idx;
          const displayLetter = status === 'lost' ? puzzle.solution[idx] : grid[idx];
          const displayColor = status === 'lost' ? 'correct' : colors[idx];

          return (
            <button
              key={idx}
              type="button"
              className={`waffle-tile ${displayColor} ${isFixed ? 'fixed' : 'movable'} ${isSel ? 'selected' : ''}`}
              disabled={status !== 'playing' || isFixed}
              onClick={() => handleTileClick(idx)}
              aria-label={`Lettera ${displayLetter}${isFixed ? ' fissa' : ''}`}
            >
              {displayLetter}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="chip" style={{ background: 'var(--tile-correct)', color: 'var(--on-tile-colored)' }}>
          Posizione esatta
        </span>
        <span className="chip" style={{ background: 'var(--tile-present)', color: 'var(--on-tile-colored)' }}>
          Nella riga o colonna
        </span>
        <span className="chip" style={{ background: 'var(--tile-absent)', color: 'var(--on-tile-colored)' }}>
          Altrove
        </span>
      </div>
    </div>
  );
};
