import React from 'react';
import {
  Calculator,
  Grid2x2,
  Hash,
  LayoutGrid,
  Link2,
  Repeat2,
  ShieldAlert,
  Swords,
  Timer,
  Type,
} from 'lucide-react';
import { ParoleFlavorId } from '../types/game';

export const PAROLE_FLAVORS: {
  id: ParoleFlavorId;
  label: string;
  shortDesc: string;
  icon: React.ReactNode;
}[] = [
  { id: 'classic', label: 'Classico', shortDesc: '4–7 lettere', icon: <Type size={15} /> },
  { id: 'word500', label: 'Parola500', shortDesc: 'Deduzione 500', icon: <Hash size={15} /> },
  { id: 'multi', label: 'Multi-Parola', shortDesc: '2×/4×/8×/16×', icon: <LayoutGrid size={15} /> },
  { id: 'absurdle', label: 'Assurdle', shortDesc: 'Avversariale', icon: <Swords size={15} /> },
  { id: 'fibble', label: 'Bugiardle', shortDesc: '1 bugia/riga', icon: <ShieldAlert size={15} /> },
  { id: 'antiwordle', label: 'Contrario', shortDesc: 'Sopravvivenza', icon: <Repeat2 size={15} /> },
  { id: 'weaver', label: 'Catena', shortDesc: '1 lettera alla volta', icon: <Link2 size={15} /> },
  { id: 'speed', label: 'Lampo', shortDesc: 'A tempo', icon: <Timer size={15} /> },
  { id: 'waffle', label: 'Cialda', shortDesc: 'Incroci a scambio', icon: <Grid2x2 size={15} /> },
  { id: 'nerdle', label: 'Calcolando', shortDesc: 'Equazioni', icon: <Calculator size={15} /> },
];

interface Props {
  active: ParoleFlavorId;
  onSelect: (id: ParoleFlavorId) => void;
}

export const ParoleFlavorBar: React.FC<Props> = ({ active, onSelect }) => {
  return (
    <div className="flavor-bar-wrap" role="tablist" aria-label="Varianti di Parole">
      <div className="flavor-bar">
        {PAROLE_FLAVORS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={active === f.id}
            className={`flavor-chip ${active === f.id ? 'active' : ''}`}
            onClick={() => onSelect(f.id)}
            title={f.shortDesc}
          >
            {f.icon}
            <span>{f.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
