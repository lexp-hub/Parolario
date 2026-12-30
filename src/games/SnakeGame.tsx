import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, Sparkles, Waves } from 'lucide-react';
import { SNAKE_THEMES } from '../data/snakeThemes';
import { COMMON_4, COMMON_5, COMMON_6, COMMON_7 } from '../data/commonWords';
import { isValidWord } from '../data/dictionary';
import { UserSettings } from '../types/game';
import {
  areAdjacent8,
  buildRandomSnakePuzzle,
  buildSnakePuzzle,
  matchSnakeTrace,
  SnakePuzzle,
  SnakeWordPlacement,
} from '../utils/snakeEngine';
import { playSoftError, playSoftSuccess, playSoftTap } from '../utils/sound';

const FOUND_COLORS = [
  '#bfe0c4', // salvia morbida
  '#f3cfbc', // pesca
  '#c7ddf2', // cielo
  '#dfd2f5', // lavanda
  '#f5dfc0', // miele
  '#cde6dc', // menta
  '#f0cedc', // rosa cipria
];

const SPANGRAM_COLOR = '#f7cf68';

interface Props {
  settings: UserSettings;
  completedIds: string[];
  onThemeComplete: (themeId: string) => void;
  onToast: (msg: string) => void;
  onCelebrate: () => void;
}

function pickNextSnakeTheme(completedIds: string[], excludeId?: string) {
  const unseen = SNAKE_THEMES.filter((t) => !completedIds.includes(t.id) && t.id !== excludeId);
  const pool = unseen.length > 0 ? unseen : SNAKE_THEMES.filter((t) => t.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] ?? SNAKE_THEMES[0];
}

export const SnakeGame: React.FC<Props> = ({
  settings,
  completedIds,
  onThemeComplete,
  onToast,
  onCelebrate,
}) => {
  const [mode, setMode] = useState<'themed' | 'free'>('themed');
  const [puzzle, setPuzzle] = useState<SnakePuzzle>(() => buildSnakePuzzle(pickNextSnakeTheme(completedIds)));
  const [foundPlacements, setFoundPlacements] = useState<SnakeWordPlacement[]>([]);
  const [bonusWords, setBonusWords] = useState<string[]>([]);
  const [hintCharge, setHintCharge] = useState(0); // 0..3
  const [hintedIds, setHintedIds] = useState<string[]>([]);
  const [trace, setTrace] = useState<number[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [centers, setCenters] = useState<{ x: number; y: number }[]>([]);
  const [boardSize, setBoardSize] = useState({ w: 360, h: 360 });
  const dragMovedRef = useRef(false);

  const foundIds = useMemo(() => new Set(foundPlacements.map((p) => p.id)), [foundPlacements]);
  const allFound = foundPlacements.length === puzzle.placements.length;

  const startNew = useCallback(
    (nextMode: 'themed' | 'free' = mode) => {
      const p =
        nextMode === 'themed'
          ? buildSnakePuzzle(pickNextSnakeTheme(completedIds, puzzle.id))
          : buildRandomSnakePuzzle(6, 5, { 4: COMMON_4, 5: COMMON_5, 6: COMMON_6, 7: COMMON_7 });
      setMode(nextMode);
      setPuzzle(p);
      setFoundPlacements([]);
      setBonusWords([]);
      setHintCharge(0);
      setHintedIds([]);
      setTrace([]);
      setIsDragging(false);
    },
    [mode, completedIds, puzzle.id]
  );

  // Measure cell center coordinates for crisp SVG snake strokes
  const measureCenters = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const bRect = board.getBoundingClientRect();
    setBoardSize({ w: bRect.width, h: bRect.height });
    const list: { x: number; y: number }[] = [];
    for (let i = 0; i < puzzle.rows * puzzle.cols; i++) {
      const el = cellRefs.current[i];
      if (!el) {
        list.push({ x: 0, y: 0 });
      } else {
        const r = el.getBoundingClientRect();
        list.push({
          x: r.left - bRect.left + r.width / 2,
          y: r.top - bRect.top + r.height / 2,
        });
      }
    }
    setCenters(list);
  }, [puzzle.rows, puzzle.cols]);

  useEffect(() => {
    measureCenters();
    const ro = new ResizeObserver(measureCenters);
    if (boardRef.current) ro.observe(boardRef.current);
    window.addEventListener('resize', measureCenters);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureCenters);
    };
  }, [measureCenters, puzzle]);

  const submitTrace = useCallback(
    (cells: number[]) => {
      if (cells.length < 3) {
        setTrace([]);
        return;
      }

      const match = matchSnakeTrace(cells, puzzle, foundIds);
      if (match) {
        const nextFound = [...foundPlacements, match.matchedPlacement];
        setFoundPlacements(nextFound);
        setHintedIds((h) => h.filter((id) => id !== match.matchedPlacement.id));
        setTrace([]);
        playSoftSuccess(settings.soundEnabled);
        if (match.matchedPlacement.isSpangram) {
          onToast(`👑 Parola Regina trovata: ${match.word}!`);
        } else {
          onToast(`✨ Trovata: ${match.word}!`);
        }
        if (nextFound.length === puzzle.placements.length) {
          onCelebrate();
          if (!puzzle.isFreeMode) onThemeComplete(puzzle.id);
        }
        return;
      }

      const word = cells.map((i) => puzzle.letters[i]).join('');
      if (word.length >= 4 && isValidWord(word)) {
        if (bonusWords.includes(word)) {
          onToast(`Hai già contato "${word}"`);
        } else {
          setBonusWords((prev) => [...prev, word]);
          setHintCharge((c) => Math.min(3, c + 1));
          playSoftTap(settings.soundEnabled);
          onToast(`Parola bonus "${word}"! (+1 carica indizio)`);
        }
      } else {
        playSoftError(settings.soundEnabled);
      }
      setTrace([]);
    },
    [puzzle, foundIds, foundPlacements, bonusWords, settings.soundEnabled, onToast, onCelebrate, onThemeComplete]
  );

  const hitTestCell = (clientX: number, clientY: number): number | null => {
    const board = boardRef.current;
    if (!board || centers.length === 0) return null;
    const bRect = board.getBoundingClientRect();
    const x = clientX - bRect.left;
    const y = clientY - bRect.top;

    // Radial hit-test so diagonal dragging never accidentally clips orthogonal neighbors
    const approxCellW = bRect.width / puzzle.cols;
    const hitRadius = approxCellW * 0.4;
    const hitRadiusSq = hitRadius * hitRadius;

    let bestIdx: number | null = null;
    let bestDist = hitRadiusSq;
    for (let i = 0; i < centers.length; i++) {
      const dx = x - centers[i].x;
      const dy = y - centers[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= bestDist) {
        bestDist = d2;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const cellStateMap = useMemo(() => {
    const map = new Map<number, { type: 'found' | 'spangram'; color: string }>();
    foundPlacements.forEach((p, idx) => {
      const color = p.isSpangram ? SPANGRAM_COLOR : FOUND_COLORS[idx % FOUND_COLORS.length];
      for (const c of p.cells) {
        map.set(c, { type: p.isSpangram ? 'spangram' : 'found', color });
      }
    });
    return map;
  }, [foundPlacements]);

  const hintedCells = useMemo(() => {
    const s = new Set<number>();
    for (const p of puzzle.placements) {
      if (hintedIds.includes(p.id)) {
        for (const c of p.cells) s.add(c);
      }
    }
    return s;
  }, [puzzle.placements, hintedIds]);

  const handlePointerDown = (idx: number, e: React.PointerEvent) => {
    if (allFound || cellStateMap.has(idx)) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    dragMovedRef.current = false;

    // Click-by-click mode support
    if (trace.length > 0) {
      const last = trace[trace.length - 1];
      if (idx === last) {
        submitTrace(trace);
        setIsDragging(false);
        return;
      }
      if (trace.length >= 2 && idx === trace[trace.length - 2]) {
        setTrace((t) => t.slice(0, -1));
        return;
      }
      if (!trace.includes(idx) && areAdjacent8(last, idx, puzzle.cols)) {
        setTrace((t) => [...t, idx]);
        playSoftTap(settings.soundEnabled);
        return;
      }
    }

    setTrace([idx]);
    playSoftTap(settings.soundEnabled);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || allFound) return;
    const hit = hitTestCell(e.clientX, e.clientY);
    if (hit === null || cellStateMap.has(hit)) return;
    setTrace((prev) => {
      if (prev.length === 0) return [hit];
      const last = prev[prev.length - 1];
      if (hit === last) return prev;
      dragMovedRef.current = true;
      if (prev.length >= 2 && hit === prev[prev.length - 2]) {
        return prev.slice(0, -1);
      }
      if (!prev.includes(hit) && areAdjacent8(last, hit, puzzle.cols)) {
        playSoftTap(settings.soundEnabled);
        return [...prev, hit];
      }
      return prev;
    });
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragMovedRef.current && trace.length >= 3) {
      submitTrace(trace);
    }
  };

  const useHint = () => {
    if (hintCharge < 3) return;
    const nextTarget = puzzle.placements.find((p) => !foundIds.has(p.id) && !hintedIds.includes(p.id));
    if (!nextTarget) return;
    setHintCharge(0);
    setHintedIds((h) => [...h, nextTarget.id]);
    playSoftTap(settings.soundEnabled);
    onToast(`Indizio attivo: segui le caselle tratteggiate (${nextTarget.word.length} lettere)!`);
  };

  const buildPathD = (cells: number[]) => {
    if (cells.length === 0 || centers.length === 0) return '';
    return cells
      .map((c, i) => {
        const pt = centers[c];
        if (!pt) return '';
        return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ');
  };

  const currentWord = trace.map((i) => puzzle.letters[i]).join('');
  const strokeWidth = Math.max(30, Math.min(44, (boardSize.w / puzzle.cols) * 0.72));

  return (
    <div className="game-view">
      <div className="game-header">
        <div className="game-header-title">
          <h1>Serpente di Lettere</h1>
          <span className="chip chip-secondary">
            <Waves size={13} /> {foundPlacements.length}/{puzzle.placements.length} parole
          </span>
        </div>

        <div className="game-controls">
          <div className="segmented">
            <button
              type="button"
              className={`segmented-item ${mode === 'themed' ? 'active' : ''}`}
              onClick={() => startNew('themed')}
            >
              A Tema ({SNAKE_THEMES.length})
            </button>
            <button
              type="button"
              className={`segmented-item ${mode === 'free' ? 'active' : ''}`}
              onClick={() => startNew('free')}
            >
              Libero Infinito
            </button>
          </div>

          <button className="btn-pill btn-surface btn-sm" onClick={() => startNew(mode)}>
            <ArrowRight size={14} /> Prossimo
          </button>
        </div>
      </div>

      <div className="snake-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', width: '100%' }}>
          <div className="snake-preview" style={{ width: '100%', maxWidth: 430 }}>
            {currentWord || (allFound ? '🎉 TUTTE TROVATE!' : 'Trascina o clicca')}
          </div>

          <div
            ref={boardRef}
            className="snake-board-wrap"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            <svg className="snake-svg" viewBox={`0 0 ${boardSize.w} ${boardSize.h}`}>
              {foundPlacements.map((p, idx) => {
                const color = p.isSpangram ? SPANGRAM_COLOR : FOUND_COLORS[idx % FOUND_COLORS.length];
                return (
                  <path
                    key={p.id}
                    d={buildPathD(p.cells)}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {trace.length > 0 && (
                <>
                  <path
                    d={buildPathD(trace)}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth={strokeWidth * 0.9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.9}
                  />
                  {trace.length === 1 && centers[trace[0]] && (
                    <circle
                      cx={centers[trace[0]].x}
                      cy={centers[trace[0]].y}
                      r={strokeWidth * 0.45}
                      fill="var(--primary)"
                      opacity={0.9}
                    />
                  )}
                </>
              )}
            </svg>

            <div
              className="snake-grid"
              style={{ gridTemplateColumns: `repeat(${puzzle.cols}, 1fr)` }}
            >
              {puzzle.letters.map((ch, idx) => {
                const foundInfo = cellStateMap.get(idx);
                const isActive = trace.includes(idx);
                const isHinted = hintedCells.has(idx) && !foundInfo;
                const cls = ['snake-cell'];
                if (isActive) cls.push('active');
                else if (foundInfo) cls.push(foundInfo.type);
                else cls.push('idle');
                if (isHinted) cls.push('hinted');

                return (
                  <button
                    key={idx}
                    ref={(el) => {
                      cellRefs.current[idx] = el;
                    }}
                    type="button"
                    className={cls.join(' ')}
                    onPointerDown={(e) => handlePointerDown(idx, e)}
                    aria-label={ch}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          {trace.length >= 3 && !allFound && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-pill btn-primary btn-sm" onClick={() => submitTrace(trace)}>
                <Check size={15} /> Conferma “{currentWord}”
              </button>
              <button className="btn-pill btn-surface btn-sm" onClick={() => setTrace([])}>
                Annulla
              </button>
            </div>
          )}
        </div>

        <aside className="snake-side">
          <div className="m3-card">
            <span className="chip chip-primary" style={{ marginBottom: 8 }}>
              {puzzle.isFreeMode ? 'Modalità Infinita' : `Tema · ${completedIds.length}/${SNAKE_THEMES.length}`}
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 500 }}>{puzzle.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '6px 0 0' }}>{puzzle.clue}</p>
          </div>

          <div className="m3-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: '0.9rem' }}>Barra Indizio</strong>
              <span className="chip">{hintCharge}/3</span>
            </div>
            <div className="hint-bar-track" style={{ marginBottom: 12 }}>
              <div className="hint-bar-fill" style={{ width: `${(hintCharge / 3) * 100}%` }} />
            </div>
            <button
              className="btn-pill btn-tonal btn-sm"
              style={{ width: '100%' }}
              disabled={hintCharge < 3 || allFound}
              onClick={useHint}
            >
              <Lightbulb size={15} />
              {hintCharge >= 3 ? 'Rivela un percorso!' : 'Trova parole bonus per caricare'}
            </button>
          </div>

          <div className="m3-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: 10 }}>
              Parole scoperte ({foundPlacements.length}/{puzzle.placements.length})
            </strong>
            <div className="word-chip-list">
              {puzzle.placements.map((p) => {
                const isFound = foundIds.has(p.id);
                return (
                  <span
                    key={p.id}
                    className={`chip ${isFound ? (p.isSpangram ? 'chip-gold' : 'chip-primary') : ''}`}
                    style={{ fontSize: '0.8rem', padding: '5px 12px' }}
                  >
                    {isFound ? (
                      <>
                        {p.isSpangram && <Sparkles size={12} />} {p.word}
                      </>
                    ) : (
                      `${p.isSpangram ? '👑 ' : ''}${'•'.repeat(p.word.length)}`
                    )}
                  </span>
                );
              })}
            </div>
          </div>

          {allFound && (
            <button className="btn-pill btn-primary" onClick={() => startNew(mode)}>
              Prossimo Serpente <ArrowRight size={16} />
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
