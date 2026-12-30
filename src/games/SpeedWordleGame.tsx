import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { evaluateGuess, getKeyboardStates, pickRandom } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const INITIAL_SECONDS = 90;
const BONUS_SECONDS = 20;
const SKIP_PENALTY = 5;
const MAX_ROWS = 6;

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number) => void;
  onCelebrate: () => void;
}

export const SpeedWordleGame: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [timeLeft, setTimeLeft] = useState(INITIAL_SECONDS);
  const [target, setTarget] = useState(() => pickRandom(COMMON_5));
  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [solvedCount, setSolvedCount] = useState(0);
  const [score, setScore] = useState(0);
  const [shake, setShake] = useState(false);

  const nextWord = useCallback(() => {
    setTarget(pickRandom(COMMON_5));
    setGuesses([]);
    setEvals([]);
    setCurrent('');
  }, []);

  const startGame = () => {
    setPhase('playing');
    setTimeLeft(INITIAL_SECONDS);
    setSolvedCount(0);
    setScore(0);
    nextWord();
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('ended');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'ended') {
      onFinish(solvedCount > 0, score);
      if (solvedCount >= 3) onCelebrate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const onKey = useCallback(
    (k: string) => {
      if (phase !== 'playing') return;
      if (current.length < 5) {
        setCurrent((p) => p + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [phase, current.length, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (phase !== 'playing') return;
    setCurrent((p) => p.slice(0, -1));
  }, [phase]);

  const onEnter = useCallback(() => {
    if (phase !== 'playing') return;
    if (current.length < 5) {
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 380);
      return;
    }
    if (!isValidWord(current, 5)) {
      onToast('Parola non valida');
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 380);
      return;
    }

    const ev = evaluateGuess(current, target);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, ev];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCurrent('');

    if (current === target) {
      const gained = 100 + (MAX_ROWS - nextGuesses.length) * 20;
      setSolvedCount((c) => c + 1);
      setScore((s) => s + gained);
      setTimeLeft((t) => Math.min(180, t + BONUS_SECONDS));
      playSoftSuccess(settings.soundEnabled);
      onToast(`+${BONUS_SECONDS}s · +${gained} pt!`);
      setTimeout(nextWord, 350);
    } else if (nextGuesses.length >= MAX_ROWS) {
      playSoftError(settings.soundEnabled);
      onToast(`Era ${target}! Nuova parola!`);
      setTimeout(nextWord, 650);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [phase, current, target, guesses, evals, settings.soundEnabled, onToast, nextWord]);

  const skipWord = () => {
    if (phase !== 'playing') return;
    onToast(`Saltata (${target}) · -${SKIP_PENALTY}s`);
    setTimeLeft((t) => Math.max(0, t - SKIP_PENALTY));
    nextWord();
    playSoftError(settings.soundEnabled);
  };

  const progressPct = Math.max(0, Math.min(100, (timeLeft / INITIAL_SECONDS) * 100));

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Lampo</h1>
          <span className="chip chip-gold">
            <Timer size={13} /> {timeLeft}s
          </span>
        </div>

        <div className="game-controls">
          <span className="chip chip-primary">
            Parole: <strong>{solvedCount}</strong>
          </span>
          <span className="chip chip-secondary">
            Punti: <strong>{score}</strong>
          </span>
          {phase === 'playing' && (
            <button className="btn-pill btn-surface btn-sm" onClick={skipWord}>
              <SkipForward size={14} /> Salta (-{SKIP_PENALTY}s)
            </button>
          )}
          {phase !== 'ready' && (
            <button className="btn-pill btn-surface btn-sm" onClick={startGame}>
              <RotateCcw size={14} /> Ricomincia
            </button>
          )}
        </div>
      </div>

      <div className="hint-bar-track" style={{ maxWidth: 480 }}>
        <div
          className="hint-bar-fill"
          style={{
            width: `${progressPct}%`,
            background: timeLeft <= 15 ? 'var(--tile-red)' : 'var(--primary)',
          }}
        />
      </div>

      {phase === 'ready' && (
        <div className="m3-card" style={{ maxWidth: 440, textAlign: 'center', padding: 28 }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 500 }}>Sfida a Tempo</h2>
          <p style={{ color: 'var(--text-muted)', margin: '10px 0 20px', lineHeight: 1.48 }}>
            Parti con <strong>{INITIAL_SECONDS} secondi</strong>. Ogni parola di 5 lettere indovinata ti regala{' '}
            <strong>+{BONUS_SECONDS} secondi</strong>. Quante riesci a trovarne?
          </p>
          <button className="btn-pill btn-primary" onClick={startGame}>
            <Play size={18} /> Inizia ora
          </button>
        </div>
      )}

      {phase === 'ended' && (
        <div className="info-banner" style={{ maxWidth: 480 }}>
          <span>
            ⏱ Tempo scaduto! Hai trovato <strong>{solvedCount}</strong> parole per <strong>{score} pt</strong>.
            (Ultima parola: <strong>{target}</strong>)
          </span>
          <button className="btn-pill btn-primary btn-sm" onClick={startGame}>
            <RotateCcw size={14} /> Gioca ancora
          </button>
        </div>
      )}

      {phase !== 'ready' && (
        <>
          <div className="board" style={{ '--tile-size': 'clamp(42px, 11vw, 52px)' } as React.CSSProperties}>
            {Array.from({ length: MAX_ROWS }).map((_, r) => {
              const isSub = r < guesses.length;
              const isCur = r === guesses.length && phase === 'playing';
              const word = isSub ? guesses[r] : isCur ? current : '';
              const ev = isSub ? evals[r] : undefined;
              return (
                <div key={r} className={`board-row ${isCur && shake ? 'shake' : ''}`}>
                  {Array.from({ length: 5 }).map((__, c) => (
                    <div key={c} className={`tile ${ev?.[c] ?? (word[c] ? 'filled' : '')}`}>
                      {word[c] ?? ''}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <Keyboard
            onKey={onKey}
            onEnter={onEnter}
            onBackspace={onBackspace}
            letterStates={kbStates}
            disabled={phase !== 'playing'}
          />
        </>
      )}
    </div>
  );
};
