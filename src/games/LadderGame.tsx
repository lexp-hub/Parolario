import React, { useCallback, useMemo, useState } from 'react';
import { ArrowRight, HelpCircle, Lightbulb, Sparkles } from 'lucide-react';
import { LADDER_THEMES } from '../data/ladderThemes';
import { COMMON_4, COMMON_5, COMMON_6, COMMON_7 } from '../data/commonWords';
import { getValidWordsOfLength, isValidWord, normalizeItalian } from '../data/dictionary';
import { LadderTheme, LetterState, UserSettings } from '../types/game';
import { evaluateGuess, getKeyboardStates, pickUnique } from '../utils/wordleEngine';
import { Keyboard } from '../components/Keyboard';
import { Modal } from '../components/Modal';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const MAX_GUESSES_PER_RUNG = 6;
const INTUITION_BONUS = [300, 250, 200, 150, 100];

interface Props {
  settings: UserSettings;
  completedIds: string[];
  onThemeComplete: (themeId: string, score: number) => void;
  onToast: (msg: string) => void;
  onCelebrate: () => void;
}

function pickNextTheme(completedIds: string[], excludeId?: string): LadderTheme {
  const unseen = LADDER_THEMES.filter((t) => !completedIds.includes(t.id) && t.id !== excludeId);
  const pool = unseen.length > 0 ? unseen : LADDER_THEMES.filter((t) => t.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] ?? LADDER_THEMES[0];
}

function buildEndlessLadder(): LadderTheme {
  const w4 = COMMON_4[Math.floor(Math.random() * COMMON_4.length)];
  const w5 = COMMON_5[Math.floor(Math.random() * COMMON_5.length)];
  const w6 = COMMON_6[Math.floor(Math.random() * COMMON_6.length)];
  const w7 = COMMON_7[Math.floor(Math.random() * COMMON_7.length)];
  const pool8 = getValidWordsOfLength(8);
  const w8 = pool8[Math.floor(Math.random() * pool8.length)];
  return {
    id: `infinito-${Date.now()}`,
    title: 'Scalata Infinita',
    emoji: '♾️',
    hint: 'Parole casuali crescenti da 4 a 8 lettere',
    aliases: [],
    words: [w4, w5, w6, w7, w8],
  };
}

export const LadderGame: React.FC<Props> = ({
  settings,
  completedIds,
  onThemeComplete,
  onToast,
  onCelebrate,
}) => {
  const [mode, setMode] = useState<'themed' | 'endless'>('themed');
  const [theme, setTheme] = useState<LadderTheme>(() => pickNextTheme(completedIds));
  const [rungIdx, setRungIdx] = useState(0); // 0..4 -> lengths 4..8
  const [rungResults, setRungResults] = useState<('pending' | 'solved' | 'missed')[]>(
    () => Array(5).fill('pending')
  );
  const [guesses, setGuesses] = useState<string[]>([]);
  const [evals, setEvals] = useState<LetterState[][]>([]);
  const [current, setCurrent] = useState('');
  const [shake, setShake] = useState(false);

  const [themeGuessed, setThemeGuessed] = useState(false);
  const [themeBonus, setThemeBonus] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showGuessModal, setShowGuessModal] = useState(false);
  const [guessTab, setGuessTab] = useState<'choice' | 'free'>('choice');
  const [freeText, setFreeText] = useState('');
  const [wrongThemeTries, setWrongThemeTries] = useState(0);
  const [score, setScore] = useState(0);
  const [allDone, setAllDone] = useState(false);

  const targetWord = theme.words[rungIdx];
  const wordLen = targetWord.length;

  const choices = useMemo(() => {
    const distractors = pickUnique(
      LADDER_THEMES.filter((t) => t.id !== theme.id),
      3
    );
    const all = [theme, ...distractors];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [theme]);

  const kbStates = useMemo(() => getKeyboardStates(guesses, evals), [guesses, evals]);

  const startNextTheme = (nextMode: 'themed' | 'endless' = mode) => {
    const next = nextMode === 'themed' ? pickNextTheme(completedIds, theme.id) : buildEndlessLadder();
    setMode(nextMode);
    setTheme(next);
    setRungIdx(0);
    setRungResults(Array(5).fill('pending'));
    setGuesses([]);
    setEvals([]);
    setCurrent('');
    setThemeGuessed(false);
    setThemeBonus(0);
    setShowHint(false);
    setFreeText('');
    setWrongThemeTries(0);
    setScore(0);
    setAllDone(false);
  };

  const advanceRung = useCallback(
    (result: 'solved' | 'missed', bonusAdd: number) => {
      const nextResults = [...rungResults];
      nextResults[rungIdx] = result;
      setRungResults(nextResults);
      const nextScore = score + bonusAdd;
      setScore(nextScore);

      if (rungIdx < 4) {
        setTimeout(() => {
          setRungIdx((r) => r + 1);
          setGuesses([]);
          setEvals([]);
          setCurrent('');
        }, 750);
      } else {
        setAllDone(true);
        const solvedCount = nextResults.filter((x) => x === 'solved').length;
        if (solvedCount >= 3 || themeGuessed) {
          playSoftSuccess(settings.soundEnabled);
          onCelebrate();
        }
        if (mode === 'themed') {
          onThemeComplete(theme.id, nextScore);
        }
      }
    },
    [rungResults, rungIdx, score, themeGuessed, settings.soundEnabled, onCelebrate, onThemeComplete, theme.id]
  );

  const onKey = useCallback(
    (k: string) => {
      if (allDone || showGuessModal) return;
      if (current.length < wordLen) {
        setCurrent((p) => p + k);
        playSoftTap(settings.soundEnabled);
      }
    },
    [allDone, showGuessModal, current.length, wordLen, settings.soundEnabled]
  );

  const onBackspace = useCallback(() => {
    if (allDone || showGuessModal) return;
    setCurrent((p) => p.slice(0, -1));
  }, [allDone, showGuessModal]);

  const onEnter = useCallback(() => {
    if (allDone || showGuessModal) return;
    if (current.length < wordLen) {
      onToast(`Servono ${wordLen} lettere`);
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 450);
      return;
    }
    if (!isValidWord(current, wordLen)) {
      onToast('Parola non presente nel dizionario italiano');
      setShake(true);
      playSoftError(settings.soundEnabled);
      setTimeout(() => setShake(false), 450);
      return;
    }

    const ev = evaluateGuess(current, targetWord);
    const nextGuesses = [...guesses, current];
    const nextEvals = [...evals, ev];
    setGuesses(nextGuesses);
    setEvals(nextEvals);
    setCurrent('');

    if (current === targetWord) {
      const pts = 50 + (MAX_GUESSES_PER_RUNG - nextGuesses.length) * 15;
      playSoftSuccess(settings.soundEnabled);
      onToast(rungIdx < 4 ? `Gradino ${wordLen} superato! +${pts} pt` : `Scaletta completata! +${pts} pt`);
      advanceRung('solved', pts);
    } else if (nextGuesses.length >= MAX_GUESSES_PER_RUNG) {
      playSoftError(settings.soundEnabled);
      onToast(`Era ${targetWord} — passiamo al prossimo gradino!`);
      advanceRung('missed', 0);
    } else {
      playSoftTap(settings.soundEnabled);
    }
  }, [allDone, showGuessModal, current, wordLen, targetWord, guesses, evals, rungIdx, settings.soundEnabled, onToast, advanceRung]);

  const submitChoiceGuess = (chosen: LadderTheme) => {
    if (chosen.id === theme.id) {
      const bonus = Math.max(50, (INTUITION_BONUS[rungIdx] ?? 100) - wrongThemeTries * 40);
      setThemeGuessed(true);
      setThemeBonus(bonus);
      setScore((s) => s + bonus);
      setShowGuessModal(false);
      playSoftSuccess(settings.soundEnabled);
      onCelebrate();
      onToast(`Esatto! Tema "${theme.title}" (+${bonus} pt Intuito)!`);
    } else {
      setWrongThemeTries((w) => w + 1);
      playSoftError(settings.soundEnabled);
      onToast('Non è questo il tema — riprova dopo un altro gradino!');
    }
  };

  const submitFreeGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeItalian(freeText);
    if (!clean) return;
    const titleNorm = normalizeItalian(theme.title);
    const aliasMatch = theme.aliases.some((a) => {
      const an = normalizeItalian(a);
      return clean === an || (clean.length >= 4 && (titleNorm.includes(clean) || an.includes(clean)));
    });
    if (clean === titleNorm || aliasMatch) {
      submitChoiceGuess(theme);
    } else {
      setWrongThemeTries((w) => w + 1);
      playSoftError(settings.soundEnabled);
      onToast('Non corrisponde al tema segreto — continua a salire!');
    }
  };

  const tileSize = wordLen >= 8 ? 'clamp(31px, 8.2vw, 44px)' : wordLen === 7 ? 'clamp(35px, 9.2vw, 48px)' : 'clamp(42px, 11vw, 52px)';

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Scaletta Misteriosa</h1>
          <span className="chip chip-primary">
            Temi scoperti: {completedIds.length}/{LADDER_THEMES.length}
          </span>
        </div>

        <div className="game-controls">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-item ${mode === 'themed' ? 'active' : ''}`}
              onClick={() => startNextTheme('themed')}
            >
              Temi ({LADDER_THEMES.length})
            </button>
            <button
              type="button"
              className={`segmented-item ${mode === 'endless' ? 'active' : ''}`}
              onClick={() => startNextTheme('endless')}
            >
              Infinita
            </button>
          </div>
          <span className="chip chip-gold">
            <Sparkles size={13} /> {score} pt
          </span>
          {mode === 'themed' && !themeGuessed && !allDone && (
            <button className="btn-pill btn-secondary btn-sm" onClick={() => setShowGuessModal(true)}>
              <HelpCircle size={14} /> Indovina il Tema
            </button>
          )}
          {mode === 'themed' && !showHint && !themeGuessed && !allDone && (
            <button className="btn-pill btn-surface btn-sm" onClick={() => setShowHint(true)}>
              <Lightbulb size={14} /> Indizio
            </button>
          )}
          <button className="btn-pill btn-surface btn-sm" onClick={() => startNextTheme(mode)}>
            <ArrowRight size={14} /> Nuova
          </button>
        </div>
      </div>

      {/* Visual Theme & Escalating Ladder */}
      <div className="ladder-steps">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.35rem' }}>{mode === 'endless' ? '♾️' : themeGuessed || allDone ? theme.emoji : '🔒'}</span>
            <div>
              <div style={{ fontWeight: 900, fontSize: '0.98rem' }}>
                {mode === 'endless' ? 'Scalata Infinita' : themeGuessed || allDone ? theme.title : 'Tema Misterioso'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {mode === 'endless'
                  ? 'Serie casuale infinita da 4 a 8 lettere'
                  : themeGuessed
                  ? `Bonus Intuito: +${themeBonus} pt`
                  : showHint || allDone
                  ? theme.hint
                  : 'Scala le parole da 4 a 8 lettere per scoprirlo'}
              </div>
            </div>
          </div>
          <span className="chip chip-tertiary">Gradino {rungIdx + 1}/5</span>
        </div>

        {theme.words.map((w, idx) => {
          const st = rungResults[idx];
          const isActive = !allDone && idx === rungIdx;
          return (
            <div key={idx} className={`ladder-rung ${isActive ? 'active' : ''} ${st === 'solved' ? 'solved' : ''}`}>
              <span className="ladder-rung-num">{w.length}</span>
              <div className="ladder-rung-slots">
                {w.split('').map((ch, ci) => (
                  <span
                    key={ci}
                    className={`ladder-slot ${st === 'solved' ? 'filled' : st === 'missed' ? 'missed' : ''}`}
                  >
                    {st === 'solved' || st === 'missed' || allDone ? ch : ''}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {allDone ? (
        <div className="m3-card" style={{ maxWidth: 460, width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '2.4rem', marginBottom: 6 }}>{theme.emoji}</div>
          <h2 style={{ fontWeight: 900, fontSize: '1.4rem' }}>{theme.title}</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 16px' }}>
            Parole scalate: <strong>{rungResults.filter((x) => x === 'solved').length}/5</strong> · Punteggio totale: <strong>{score} pt</strong>
          </p>
          <button className="btn-pill btn-primary" onClick={() => startNextTheme(mode)}>
            Prossima Scaletta <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className="board" style={{ '--tile-size': tileSize } as React.CSSProperties}>
            {Array.from({ length: MAX_GUESSES_PER_RUNG }).map((_, r) => {
              const isSub = r < guesses.length;
              const isCur = r === guesses.length;
              const word = isSub ? guesses[r] : isCur ? current : '';
              const ev = isSub ? evals[r] : undefined;
              return (
                <div key={r} className={`board-row ${isCur && shake ? 'shake' : ''}`}>
                  {Array.from({ length: wordLen }).map((__, c) => (
                    <div
                      key={c}
                      className={`tile ${ev?.[c] ?? (word[c] ? 'filled' : '')} ${isSub ? 'flip' : ''}`}
                      style={{ animationDelay: isSub ? `${c * 50}ms` : undefined }}
                    >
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
            physicalActive={!showGuessModal}
          />
        </>
      )}

      <Modal open={showGuessModal} title="Indovina il Tema Segreto" onClose={() => setShowGuessModal(false)}>
        <p style={{ marginTop: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Bonus Intuito attuale: <strong>+{Math.max(50, (INTUITION_BONUS[rungIdx] ?? 100) - wrongThemeTries * 40)} pt</strong>
        </p>

        <div className="segmented" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`segmented-item ${guessTab === 'choice' ? 'active' : ''}`}
            onClick={() => setGuessTab('choice')}
          >
            Scegli tra 4
          </button>
          <button
            type="button"
            className={`segmented-item ${guessTab === 'free' ? 'active' : ''}`}
            onClick={() => setGuessTab('free')}
          >
            Scrivi tu
          </button>
        </div>

        {guessTab === 'choice' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className="btn-pill btn-surface"
                style={{ justifyContent: 'flex-start', padding: '14px 18px' }}
                onClick={() => submitChoiceGuess(ch)}
              >
                <span style={{ fontSize: '1.25rem' }}>{ch.emoji}</span>
                <span>{ch.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={submitFreeGuess} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              id="ladder-theme-guess"
              name="ladderThemeGuess"
              type="text"
              className="text-input"
              placeholder="Es. Musica, Cucina, Mare..."
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-pill btn-primary">
              Conferma tema
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
