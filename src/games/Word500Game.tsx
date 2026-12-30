import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Copy, Eraser, Infinity as InfinityIcon, RotateCcw } from 'lucide-react';
import { COMMON_5 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { LetterState, UserSettings } from '../types/game';
import { evaluateGuess, getDailySeed, getTodayKey, mulberry32, pickRandom } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const MAX_ROWS = 8;

type NoteState = 'none' | 'correct' | 'present' | 'absent';

export function countWord500(guess: string, target: string): { greens: number; yellows: number; reds: number } {
  const ev = evaluateGuess(guess, target);
  let greens = 0;
  let yellows = 0;
  let reds = 0;
  for (const s of ev) {
    if (s === 'correct') greens++;
    else if (s === 'present') yellows++;
    else reds++;
  }
  return { greens, yellows, reds };
}

interface Props {
  settings: UserSettings;
  onToast: (msg: string) => void;
  onFinish: (won: boolean, score?: number, dailyKey?: string) => void;
  onCelebrate: () => void;
}

export const Word500Game: React.FC<Props> = ({ settings, onToast, onFinish, onCelebrate }) => {
  const [mode, setMode] = useState<'infinite' | 'daily'>('infinite');
  const [roundKey, setRoundKey] = useState(0);

  const target = useMemo(() => {
    if (mode === 'daily') {
      return pickRandom(COMMON_5, mulberry32(getDailySeed('word500')));
    }
    return pickRandom(COMMON_5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, roundKey]);

  const [guesses, setGuesses] = useState<string[]>([]);
  const [clues, setClues] = useState<{ greens: number; yellows: number; reds: number }[]>([]);
  const [notes, setNotes] = useState<Record<string, NoteState>>({});
  const [showTruth, setShowTruth] = useState(false);
  const [current, setCurrent] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shake, setShake] = useState(false);

  useEffect(() => {
    setGuesses([]);
    setClues([]);
    setNotes({});
    setShowTruth(false);
    setCurrent('');
    setStatus('playing');
  }, [mode, roundKey]);

  // Keyboard colors follow ONLY the player's own personal notes (never leaking hidden answer!)
  const kbStates = useMemo(() => {
    const priority: Record<LetterState, number> = { empty: 0, absent: 1, present: 2, correct: 3 };
    const map: Record<string, LetterState> = {};
    for (const [key, note] of Object.entries(notes)) {
      if (note === 'none') continue;
      const [rStr, cStr] = key.split('-');
      const ch = guesses[Number(rStr)]?.[Number(cStr)];
      if (!ch) continue;
      const prev = map[ch] ?? 'empty';
      if (priority[note] > priority[prev]) {
        map[ch] = note;
      }
    }
    return map;
  }, [notes, guesses]);

  const toggleNote = (r: number, c: number) => {
    if (status !== 'playing' || r >= guesses.length) return;
    const key = `${r}-${c}`;
    setNotes((prev) => {
      const cur = prev[key] ?? 'none';
      const next: NoteState =
        cur === 'none' ? 'correct' : cur === 'correct' ? 'present' : cur === 'present' ? 'absent' : 'none';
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
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 450);
      return;
    }
    if (!isValidWord(current, 5)) {
      onToast('Parola non presente nel dizionario italiano');
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 450);
      return;
    }

    const res = countWord500(current, target);
    const nextGuesses = [...guesses, current];
    const nextClues = [...clues, res];
    setGuesses(nextGuesses);
    setClues(nextClues);
    setCurrent('');

    const dailyId = mode === 'daily' ? `word500-${getTodayKey()}` : undefined;
    if (current === target) {
      setStatus('won');
      setShowTruth(true);
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onFinish(true, MAX_ROWS - nextGuesses.length + 1, dailyId);
      onToast(`Geniale! Indovinata in ${nextGuesses.length} tentativi!`);
    } else if (nextGuesses.length >= MAX_ROWS) {
      setStatus('lost');
      setShowTruth(true);
      playSoftError(settings.soundEnabled);
      onFinish(false, undefined, dailyId);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [status, current, target, guesses, clues, mode, settings.soundEnabled, onToast, onCelebrate, onFinish]);

  const handleCopy = () => {
    const rows = clues.map((c) => `🟢${c.greens} 🟡${c.yellows} 🔴${c.reds}`).join('\n');
    const text = `Parolario Parola500 (${status === 'won' ? `${guesses.length}/${MAX_ROWS}` : `X/${MAX_ROWS}`})\n\n${rows}`;
    navigator.clipboard?.writeText(text).then(
      () => onToast('Risultato copiato!'),
      () => onToast('Impossibile copiare negli appunti')
    );
  };

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Parola500</h1>
          <span className="chip chip-primary">Deduzione 500</span>
        </div>

        <div className="game-controls">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-item ${mode === 'infinite' ? 'active' : ''}`}
              onClick={() => setMode('infinite')}
            >
              <InfinityIcon size={14} /> Infinita
            </button>
            <button
              type="button"
              className={`segmented-item ${mode === 'daily' ? 'active' : ''}`}
              onClick={() => setMode('daily')}
            >
              <Calendar size={14} /> Giorno
            </button>
          </div>
          {Object.keys(notes).length > 0 && status === 'playing' && (
            <button
              type="button"
              className="btn-pill btn-surface btn-sm"
              onClick={() => setNotes({})}
              title="Azzera gli appunti personali"
            >
              <Eraser size={14} /> Pulisci note
            </button>
          )}
        </div>
      </div>

      <div className="info-banner" style={{ maxWidth: 520 }}>
        {status === 'playing' ? (
          <span>
            I numeri a destra indicano solo <strong>quante</strong> lettere sono{' '}
            <strong style={{ color: 'var(--tile-correct)' }}>verdi</strong>,{' '}
            <strong style={{ color: 'var(--tile-present)' }}>gialle</strong> e{' '}
            <strong style={{ color: 'var(--tile-red)' }}>rosse</strong>. Tocca le tessere per prendere appunti!
          </span>
        ) : (
          <>
            <span>
              {status === 'won' ? (
                <>
                  🎉 Trovata <strong>{target}</strong> in {guesses.length}/{MAX_ROWS}!
                </>
              ) : (
                <>
                  La parola segreta era <strong>{target}</strong>.
                </>
              )}
            </span>
            <button className="btn-pill btn-surface btn-sm" onClick={() => setShowTruth((s) => !s)}>
              {showTruth ? 'Nascondi colori reali' : 'Mostra colori reali'}
            </button>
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
              <RotateCcw size={14} /> Nuova
            </button>
          </>
        )}
      </div>

      <div className="board w500-board" style={{ '--tile-size': 'clamp(34px, 8.6vw, 41px)' } as React.CSSProperties}>
        {Array.from({ length: MAX_ROWS }).map((_, r) => {
          const isSub = r < guesses.length;
          const isCur = r === guesses.length && status === 'playing';
          const word = isSub ? guesses[r] : isCur ? current : '';
          const clue = isSub ? clues[r] : undefined;
          const trueEval = isSub && showTruth ? evaluateGuess(word, target) : undefined;

          return (
            <div key={r} className={`w500-row ${isCur && shake ? 'shake' : ''}`}>
              <div className="board-row">
                {Array.from({ length: 5 }).map((__, c) => {
                  const ch = word[c] ?? '';
                  const note = notes[`${r}-${c}`] ?? 'none';
                  const cls = ['tile'];
                  if (trueEval) {
                    cls.push(trueEval[c]);
                  } else if (isSub) {
                    cls.push('w500-submitted');
                    if (note !== 'none') cls.push(`w500-note-${note}`);
                  } else if (ch) {
                    cls.push('filled');
                  }

                  return (
                    <button
                      key={c}
                      type="button"
                      className={cls.join(' ')}
                      onClick={() => isSub && toggleNote(r, c)}
                      disabled={!isSub || status !== 'playing'}
                      aria-label={ch ? `Lettera ${ch}` : 'Vuota'}
                      title={isSub && status === 'playing' ? 'Tocca per annotare: Verde / Gialla / Esclusa' : undefined}
                      style={{ opacity: 1 }}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>

              <div className="w500-clues" aria-label={clue ? `${clue.greens} verdi, ${clue.yellows} gialle, ${clue.reds} rosse` : 'In attesa'}>
                <span className={`w500-pill ${clue ? 'green' : 'empty'}`}>{clue ? clue.greens : '·'}</span>
                <span className={`w500-pill ${clue ? 'yellow' : 'empty'}`}>{clue ? clue.yellows : '·'}</span>
                <span className={`w500-pill ${clue ? 'red' : 'empty'}`}>{clue ? clue.reds : '·'}</span>
              </div>
            </div>
          );
        })}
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
