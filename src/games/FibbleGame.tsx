import React, { useCallback, useMemo, useState } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { evaluateGuess, pickRandom } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const MAX_ROWS = 9; // 1 free clue row + 8 player guesses

type CellMark = 'none' | 'suspect' | 'safe';

interface FibbleRow {
  word: string;
  shownEval: LetterState[];
  lieIndex: number;
}

function makeFibbleRow(word: string, target: string): FibbleRow {
  const real = evaluateGuess(word, target);
  if (word === target) {
    return { word, shownEval: real, lieIndex: -1 };
  }
  const lieIndex = Math.floor(Math.random() * 5);
  const shown = [...real];
  const alternatives: LetterState[] = (['correct', 'present', 'absent'] as LetterState[]).filter(
    (s) => s !== real[lieIndex]
  );
  shown[lieIndex] = alternatives[Math.floor(Math.random() * alternatives.length)];
  return { word, shownEval: shown, lieIndex };
}

function createInitialGame() {
  const target = pickRandom(COMMON_5);
  let opener = pickRandom(COMMON_5);
  while (opener === target) opener = pickRandom(COMMON_5);
  return {
    target,
    rows: [makeFibbleRow(opener, target)],
  };
}

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const FibbleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [state, setState] = useState(createInitialGame);
  const [current, setCurrent] = useState('');
  const [marks, setMarks] = useState<Record<string, CellMark>>({});
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = () => {
    setState(createInitialGame());
    setCurrent('');
    setMarks({});
    setStatus('playing');
  };

  const toggleMark = (r: number, c: number) => {
    if (r >= state.rows.length) return;
    const key = `${r}-${c}`;
    setMarks((prev) => {
      const cur = prev[key] ?? 'none';
      const next: CellMark = cur === 'none' ? 'suspect' : cur === 'suspect' ? 'safe' : 'none';
      return { ...prev, [key]: next };
    });
    playSoftTap(settings.soundEnabled);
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

    const row = makeFibbleRow(current, state.target);
    const nextRows = [...state.rows, row];
    setState({ ...state, rows: nextRows });
    setCurrent('');

    if (current === state.target) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, MAX_ROWS - nextRows.length + 1);
      onToast(`Smacherato! Era ${state.target}!`);
    } else if (nextRows.length >= MAX_ROWS) {
      setStatus('lost');
      playSoftError(settings.soundEnabled);
      onFinish(false);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [status, current, state, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  // Neutral keyboard hint (we don't color keys misleadingly in Fibble)
  const emptyMap = useMemo(() => ({}), []);

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Bugiardle</h1>
          <span className="chip" style={{ background: 'var(--danger-container)', color: 'var(--danger)' }}>
            <ShieldAlert size={13} /> 1 bugia per riga
          </span>
        </div>

        <div className="game-controls">
          <span className="chip">
            Tentativi: {state.rows.length - 1}/{MAX_ROWS - 1}
          </span>
          <button className="btn-pill btn-surface btn-sm" onClick={reset}>
            <RotateCcw size={14} /> Nuova
          </button>
        </div>
      </div>

      <div className="info-banner" style={{ maxWidth: 520 }}>
        {status === 'playing' ? (
          <span>
            Ogni riga contiene <strong>esattamente una bugia</strong> nei colori. Clicca una tessera giocata per marcarla con <strong>?</strong> o <strong>✓</strong>.
          </span>
        ) : status === 'won' ? (
          <span>
            🎉 Grande intuito! La parola era <strong>{state.target}</strong>. Le caselle tratteggiate in rosso erano le bugie!
          </span>
        ) : (
          <span>
            La parola era <strong>{state.target}</strong>. Le caselle tratteggiate in rosso avevano mentito.
          </span>
        )}
      </div>

      <div className="board" style={{ '--tile-size': 'clamp(42px, 10.5vw, 50px)' } as React.CSSProperties}>
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const row = state.rows[r];
          const isCur = !row && r === state.rows.length && status === 'playing';
          return (
            <div key={r} className="board-row">
              {Array.from({ length: 5 }).map((__, c) => {
                if (row) {
                  const mark = marks[`${r}-${c}`] ?? 'none';
                  const isLieRevealed = status !== 'playing' && row.lieIndex === c;
                  return (
                    <div
                      key={c}
                      className={`tile ${row.shownEval[c]} clickable ${isLieRevealed ? 'lie-revealed' : ''}`}
                      onClick={() => toggleMark(r, c)}
                      title="Clicca per segnare ? o ✓"
                    >
                      {row.word[c]}
                      {mark !== 'none' && (
                        <span className={`tile-badge ${mark}`}>
                          {mark === 'suspect' ? '?' : '✓'}
                        </span>
                      )}
                    </div>
                  );
                }
                return (
                  <div key={c} className={`tile ${isCur && current[c] ? 'filled' : ''}`}>
                    {isCur ? current[c] ?? '' : ''}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <Keyboard
        onKey={onKey}
        onEnter={onEnter}
        onBackspace={onBackspace}
        letterStates={emptyMap}
        disabled={status !== 'playing'}
      />
    </div>
  );
};
