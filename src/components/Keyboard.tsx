import React, { useEffect } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import { LetterState } from '../types/game';

const ROWS: string[][] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

interface KeyboardProps {
  onKey: (key: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
  letterStates?: Record<string, LetterState>;
  multiStates?: Record<string, LetterState[]>;
  lockedKeys?: Set<string>;
  disabled?: boolean;
  physicalActive?: boolean;
}

export const Keyboard: React.FC<KeyboardProps> = ({
  onKey,
  onEnter,
  onBackspace,
  letterStates,
  multiStates,
  lockedKeys,
  disabled = false,
  physicalActive = true,
}) => {
  useEffect(() => {
    if (disabled || !physicalActive) return;
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (document.querySelector('.modal-backdrop')) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        onEnter();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace();
      } else if (/^[a-zA-ZàèéìòùÀÈÉÌÒÙ]$/.test(e.key)) {
        const clean = e.key
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toUpperCase();
        if (lockedKeys?.has(clean)) return;
        onKey(clean);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [disabled, physicalActive, onKey, onEnter, onBackspace, lockedKeys]);

  const multiCount = multiStates
    ? Object.values(multiStates)[0]?.length ?? 0
    : 0;

  return (
    <div className="keyboard" role="group" aria-label="Tastiera Gboard">
      {ROWS.map((row, ri) => (
        <div key={ri} className="kb-row">
          {row.map((k) => {
            if (k === 'ENTER') {
              return (
                <button
                  key={k}
                  type="button"
                  className="kb-key wide kb-enter"
                  disabled={disabled}
                  onClick={onEnter}
                  aria-label="Invio"
                >
                  <CornerDownLeft size={20} />
                </button>
              );
            }
            if (k === 'BACK') {
              return (
                <button
                  key={k}
                  type="button"
                  className="kb-key wide kb-back"
                  disabled={disabled}
                  onClick={onBackspace}
                  aria-label="Cancella"
                >
                  <Delete size={20} />
                </button>
              );
            }
            const isLocked = lockedKeys?.has(k) ?? false;
            const single = !multiStates ? letterStates?.[k] ?? 'empty' : 'empty';
            const multi = multiStates?.[k];

            return (
              <button
                key={k}
                type="button"
                className={`kb-key ${single !== 'empty' ? single : ''} ${isLocked ? 'locked' : ''}`}
                disabled={disabled || isLocked}
                onClick={() => onKey(k)}
                aria-label={k}
              >
                {multi && multi.length > 0 && (
                  <span className={`kb-quadrants q${multiCount || multi.length}`}>
                    {multi.map((st, idx) => (
                      <span key={idx} className={`kb-quad ${st}`} />
                    ))}
                  </span>
                )}
                <span className="kb-key-label">{k}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
