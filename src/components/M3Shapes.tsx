import React from 'react';
import { Check } from 'lucide-react';

export type M3ShapeKind = 'clover' | 'scallop' | 'squircle' | 'arch' | 'pill-rot';

interface OrganicBadgeProps {
  shape?: M3ShapeKind;
  bg: string;
  color: string;
  size?: number;
  children: React.ReactNode;
}

const SHAPE_PATHS: Record<M3ShapeKind, string> = {
  clover:
    'M50 8 C63 8 68 18 76 24 C84 30 92 37 92 50 C92 63 82 68 76 76 C70 84 63 92 50 92 C37 92 32 82 24 76 C16 70 8 63 8 50 C8 37 18 32 24 24 C30 16 37 8 50 8 Z',
  scallop:
    'M50 6 C57 6 62 13 68 15 C75 17 83 15 87 21 C91 27 87 35 89 41 C91 47 96 52 94 59 C92 66 85 69 82 75 C79 81 79 89 72 92 C65 95 59 90 52 91 C45 92 39 96 33 93 C26 90 25 82 20 77 C15 72 7 69 6 62 C5 55 11 49 11 43 C11 36 7 29 11 23 C15 17 24 19 30 16 C36 13 42 6 50 6 Z',
  squircle:
    'M50 6 C80 6 94 20 94 50 C94 80 80 94 50 94 C20 94 6 80 6 50 C6 20 20 6 50 6 Z',
  arch:
    'M50 8 C76 8 90 26 90 54 L90 78 C90 87 83 92 74 92 L26 92 C17 92 10 87 10 78 L10 54 C10 26 24 8 50 8 Z',
  'pill-rot':
    'M50 8 C72 8 92 22 92 44 C92 66 72 92 50 92 C28 92 8 78 8 56 C8 34 28 8 50 8 Z',
};

export const M3OrganicBadge: React.FC<OrganicBadgeProps> = ({
  shape = 'clover',
  bg,
  color,
  size = 52,
  children,
}) => (
  <span
    style={{
      position: 'relative',
      width: size,
      height: size,
      display: 'grid',
      placeItems: 'center',
      flexShrink: 0,
      color,
    }}
  >
    <svg
      viewBox="0 0 100 100"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <path d={SHAPE_PATHS[shape]} fill={bg} />
    </svg>
    <span style={{ position: 'relative', zIndex: 1, display: 'grid', placeItems: 'center' }}>
      {children}
    </span>
  </span>
);

interface SwatchProps {
  top: string;
  bottomLeft: string;
  bottomRight: string;
  active?: boolean;
}

/**
 * Vero cerchio selettore palette Android "Sfondo e Stile" diviso in 3 spicchi.
 */
export const M3PaletteSwatch: React.FC<SwatchProps> = ({
  top,
  bottomLeft,
  bottomRight,
  active,
}) => (
  <span className="m3-swatch-btn" aria-hidden="true">
    <svg viewBox="0 0 48 48" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <rect x="0" y="0" width="48" height="24" fill={top} />
      <rect x="0" y="24" width="24" height="24" fill={bottomLeft} />
      <rect x="24" y="24" width="24" height="24" fill={bottomRight} />
    </svg>
    {active && (
      <span className="m3-swatch-check">
        <Check size={14} strokeWidth={3} />
      </span>
    )}
  </span>
);

interface SwitchProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
}

export const M3Switch: React.FC<SwitchProps> = ({ checked, onToggle, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`m3-switch ${checked ? 'on' : ''}`}
    onClick={onToggle}
  >
    <span className="m3-switch-thumb">{checked && <Check size={14} strokeWidth={3.2} />}</span>
  </button>
);
