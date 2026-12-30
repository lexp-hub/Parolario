import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, CornerDownLeft, Delete, Infinity as InfinityIcon, RotateCcw } from 'lucide-react';
import { LetterState, UserSettings } from '../types/game';
import { generateEquation, validateEquation } from '../utils/nerdleEngine';
import { evaluateGuess, getDailySeed, getKeyboardStates, getTodayKey, mulberry32 } from '../utils/wordleEngine';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const MAX_ROWS = 6;
const EQ_LEN = 8;

const NUM_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const OP_KEYS = ['+', '-', '*', '/', '=', 'ENTER', 'BACK'];

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number, dailyKey?: string) => void;
  onCelebrate: () => void;
}

export const NerdleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [mode, setMode] = useState<'infinite' | 'daily'>('infinite');
  const [roundKey, setRoundKey] = useState(0);

  const target = useMemo(() => {
    if (mode === 'daily') {
      return generateEquation(mulberry32(getDailySeed('nerdle')));
    }
    return generateEquation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, roundKey]);

  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shake, setShake] = useState(false);

  useEffect(() => {
    setGuesses([]);
    setEvals([]);
    setCurrent('');
    setStatus('playing');
  }, [mode, roundKey]);

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const onKey = useCallback(
    (k: string) => {
      if (status !== 'playing') return;
      if (current.length < EQ_LEN) {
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
    const check = validateEquation(current);
    if (!check.valid) {
      onToast(check.error ?? 'Equazione non valida');
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 450);
      return;
    }

    const ev = evaluateGuess(current, target);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, ev];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCurrent('');

    const dailyId = mode === 'daily' ? `nerdle-${getTodayKey()}` : undefined;
    if (current === target) {
      setStatus('won');
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, MAX_ROWS - nextGuesses.length + 1, dailyId);
      onToast(`Calcolo esatto in ${nextGuesses.length} tentativi!`);
    } else if (nextGuesses.length >= MAX_ROWS) {
      setStatus('lost');
      playSoftError(settings.soundEnabled);
      onFinish(false, undefined, dailyId);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [status, current, target, guesses, evals, mode, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  useEffect(() => {
    if (status !== 'playing') return;
    const handler = (e: KeyboardEvent) => {
      if (document.querySelector('.modal-backdrop')) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onEnter();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace();
      } else if (/^[0-9+\-*/=]$/.test(e.key)) {
        onKey(e.key);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [status, onEnter, onBackspace, onKey]);

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Calcolando</h1>
          <span className="chip chip-primary">8 simboli</span>
        </div>

        <div className="game-controls">
          <div className="segmented">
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
          <button
            className="btn-pill btn-surface btn-sm"
            onClick={() => {
              if (mode === 'daily') setMode('infinite');
              setRoundKey((k) => k + 1);
            }}
          >
            <RotateCcw size={14} /> Nuova
          </button>
        </div>
      </div>

      <div className="board" style={{ '--tile-size': 'clamp(34px, 9vw, 48px)' } as React.CSSProperties}>
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const isSub = r < guesses.length;
          const isCur = r === guesses.length && status === 'playing';
          const expr = isSub ? guesses[r] : isCur ? current : '';
          const ev = isSub ? evals[r] : undefined;
          return (
            <div key={r} className={`board-row ${isCur && shake ? 'shake' : ''}`}>
              {Array.from({ length: EQ_LEN }).map((__, c) => (
                <div
                  key={c}
                  className={`tile ${ev?.[c] ?? (expr[c] ? 'filled' : '')} ${isSub ? 'flip' : ''}`}
                  style={{ animationDelay: isSub ? `${c * 50}ms` : undefined }}
                >
                  {expr[c] ?? ''}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div className="info-banner">
          <span>
            {status === 'won' ? (
              <>
                🎉 Esatto! <strong>{target}</strong> in {guesses.length}/{MAX_ROWS}!
              </>
            ) : (
              <>
                L’equazione segreta era <strong>{target}</strong>.
              </>
            )}
          </span>
          <button
            className="btn-pill btn-primary btn-sm"
            onClick={() => {
              if (mode === 'daily') setMode('infinite');
              setRoundKey((k) => k + 1);
            }}
          >
            <RotateCcw size={14} /> Prossima
          </button>
        </div>
      )}

      <div className="keyboard" style={{ maxWidth: 520 }}>
        <div className="kb-row">
          {NUM_KEYS.map((k) => {
            const st = kbStates[k] ?? 'empty';
            return (
              <button
                key={k}
                type="button"
                className={`kb-key ${st !== 'empty' ? st : ''}`}
                disabled={status !== 'playing'}
                onClick={() => onKey(k)}
              >
                {k}
              </button>
            );
          })}
        </div>
        <div className="kb-row">
          {OP_KEYS.map((k) => {
            if (k === 'ENTER') {
              return (
                <button key={k} type="button" className="kb-key wide kb-enter" disabled={status !== 'playing'} onClick={onEnter}>
                  <CornerDownLeft size={20} />
                </button>
              );
            }
            if (k === 'BACK') {
              return (
                <button key={k} type="button" className="kb-key wide kb-back" disabled={status !== 'playing'} onClick={onBackspace}>
                  <Delete size={20} />
                </button>
              );
            }
            const st = kbStates[k] ?? 'empty';
            return (
              <button
                key={k}
                type="button"
                className={`kb-key ${st !== 'empty' ? st : ''}`}
                disabled={status !== 'playing'}
                onClick={() => onKey(k)}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
