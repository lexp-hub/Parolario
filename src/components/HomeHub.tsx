import React from 'react';
import {
  ArrowUpRight,
  Calculator,
  Grid2x2,
  Hash,
  LayoutGrid,
  Link2,
  Repeat2,
  ShieldAlert,
  Sparkles,
  Swords,
  Timer,
  TrendingUp,
  Type,
  Waves,
} from 'lucide-react';
import { AllStats, GameId } from '../types/game';
import { LADDER_THEMES } from '../data/ladderThemes';
import { SNAKE_THEMES } from '../data/snakeThemes';
import { M3OrganicBadge, M3ShapeKind } from './M3Shapes';

interface HomeHubProps {
  stats: AllStats;
  onSelectGame: (game: GameId) => void;
}

const SPICES: {
  id: Exclude<GameId, 'home' | 'ladder' | 'snake'>;
  name: string;
  desc: string;
  badge: string;
  icon: React.ReactNode;
  shape: M3ShapeKind;
  bg: string;
  fg: string;
  badgeClass?: string;
}[] = [
  {
    id: 'classic',
    name: 'Classico',
    desc: 'Wordle italiano da 4 a 7 lettere, infinito o del giorno, con modalità difficile.',
    badge: '4–7 lettere',
    icon: <Type size={22} />,
    shape: 'squircle',
    bg: 'var(--primary-container)',
    fg: 'var(--on-primary-container)',
  },
  {
    id: 'word500',
    name: 'Parola500',
    desc: 'Deduzione pura: sai solo quante lettere sono verdi, gialle o rosse — non dove!',
    badge: 'Logica',
    icon: <Hash size={22} />,
    shape: 'clover',
    bg: 'var(--primary)',
    fg: 'var(--on-primary)',
    badgeClass: 'chip-primary',
  },
  {
    id: 'multi',
    name: 'Multi-Parola',
    desc: 'Dordle (2×), Quordle (4×), Octordle (8×) e Sedecordle (16×) insieme!',
    badge: '2×–16×',
    icon: <LayoutGrid size={22} />,
    shape: 'scallop',
    bg: 'var(--secondary-container)',
    fg: 'var(--on-secondary-container)',
  },
  {
    id: 'absurdle',
    name: 'Assurdle',
    desc: 'La variante avversariale che cambia parola finché può. Mettila all’angolo!',
    badge: 'Avversariale',
    icon: <Swords size={22} />,
    shape: 'arch',
    bg: 'var(--tertiary-container)',
    fg: 'var(--on-tertiary-container)',
  },
  {
    id: 'fibble',
    name: 'Bugiardle',
    desc: 'Ogni riga contiene una bugia nascosta. Clicca le tessere per segnare ? o ✓.',
    badge: '1 bugia/riga',
    icon: <ShieldAlert size={22} />,
    shape: 'clover',
    bg: 'var(--danger-container)',
    fg: 'var(--on-danger-container)',
  },
  {
    id: 'antiwordle',
    name: 'Contrario',
    desc: 'L’opposto di Wordle: resisti il più a lungo possibile senza indovinare.',
    badge: 'Sopravvivenza',
    icon: <Repeat2 size={22} />,
    shape: 'pill-rot',
    bg: 'var(--secondary-container)',
    fg: 'var(--on-secondary-container)',
  },
  {
    id: 'weaver',
    name: 'Catena',
    desc: 'Trasforma una parola in un’altra cambiando una sola lettera alla volta.',
    badge: 'Nuovo',
    icon: <Link2 size={22} />,
    shape: 'arch',
    bg: 'var(--primary-container)',
    fg: 'var(--on-primary-container)',
    badgeClass: 'chip-primary',
  },
  {
    id: 'speed',
    name: 'Lampo',
    desc: 'Sfida a tempo da 90s: ogni parola indovinata ti regala +20 secondi!',
    badge: 'Nuovo · Timer',
    icon: <Timer size={22} />,
    shape: 'pill-rot',
    bg: 'var(--gold-container)',
    fg: 'var(--on-gold-container)',
    badgeClass: 'chip-gold',
  },
  {
    id: 'waffle',
    name: 'Cialda',
    desc: '6 parole incrociate mescolate su griglia 5×5. Riordinale in max 15 scambi.',
    badge: 'Scambi',
    icon: <Grid2x2 size={22} />,
    shape: 'squircle',
    bg: 'var(--gold-container)',
    fg: 'var(--on-gold-container)',
  },
  {
    id: 'nerdle',
    name: 'Calcolando',
    desc: 'Indovina l’equazione matematica da 8 simboli in 6 tentativi.',
    badge: 'Numeri',
    icon: <Calculator size={22} />,
    shape: 'scallop',
    bg: 'var(--tertiary-container)',
    fg: 'var(--on-tertiary-container)',
  },
];

export const HomeHub: React.FC<HomeHubProps> = ({ stats, onSelectGame }) => {
  const totalPlayed = Object.values(stats.games).reduce((acc, g) => acc + (g?.played ?? 0), 0);
  const totalWon = Object.values(stats.games).reduce((acc, g) => acc + (g?.won ?? 0), 0);

  return (
    <div>
      {/* Pixel-style Hero Widget */}
      <section className="widget-hero">
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span
            className="chip"
            style={{ background: 'var(--surface-lowest)', color: 'var(--primary)', marginBottom: 12 }}
          >
            <Sparkles size={13} /> Material You · 12 giochi italiani
          </span>
          <h1 className="widget-hero-title">Gioca con le parole.</h1>
          <p className="widget-hero-sub">
            Oltre <strong>126.000 parole italiane</strong>, <strong>{LADDER_THEMES.length} temi Scaletta</strong>,{' '}
            <strong>{SNAKE_THEMES.length} temi Serpente</strong> e tutte le <strong>10 varianti di Parole</strong> — virtualmente infiniti.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-widget">
            <div className="stat-widget-num">{totalWon}</div>
            <div className="stat-widget-label">Vittorie</div>
          </div>
          <div className="stat-widget">
            <div className="stat-widget-num">
              {stats.ladderCompletedIds.length}/{LADDER_THEMES.length}
            </div>
            <div className="stat-widget-label">Scalette</div>
          </div>
          <div className="stat-widget">
            <div className="stat-widget-num">
              {stats.snakeCompletedIds.length}/{SNAKE_THEMES.length}
            </div>
            <div className="stat-widget-label">Serpenti</div>
          </div>
          {totalPlayed > 0 && (
            <div className="stat-widget">
              <div className="stat-widget-num">{Math.round((totalWon / totalPlayed) * 100)}%</div>
              <div className="stat-widget-label">Successo</div>
            </div>
          )}
        </div>
      </section>

      <div className="section-heading">
        <h2>In evidenza</h2>
        <span className="chip">Temi + Infiniti</span>
      </div>

      <section className="featured-grid">
        <button className="featured-card ladder" onClick={() => onSelectGame('ladder')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <M3OrganicBadge shape="clover" bg="var(--secondary)" color="var(--on-secondary)" size={54}>
              <TrendingUp size={24} />
            </M3OrganicBadge>
            <span className="chip" style={{ background: 'var(--surface-lowest)', color: 'var(--on-secondary-container)' }}>
              {LADDER_THEMES.length} Temi + Infinita
            </span>
          </div>
          <h3 style={{ fontSize: '1.38rem', fontWeight: 800, marginTop: 4 }}>Scaletta Misteriosa</h3>
          <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.82, lineHeight: 1.45 }}>
            Parti da 4 lettere e sali fino a 8 scoprendo il tema segreto — oppure passa alla Scalata Infinita casuale.
          </p>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontWeight: 700,
              fontSize: '0.88rem',
              marginTop: 4,
            }}
          >
            Gioca ora <ArrowUpRight size={17} />
          </span>
        </button>

        <button className="featured-card snake" onClick={() => onSelectGame('snake')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <M3OrganicBadge shape="scallop" bg="var(--tertiary)" color="var(--on-tertiary)" size={54}>
              <Waves size={24} />
            </M3OrganicBadge>
            <span className="chip" style={{ background: 'var(--surface-lowest)', color: 'var(--on-tertiary-container)' }}>
              {SNAKE_THEMES.length} Temi + Libero
            </span>
          </div>
          <h3 style={{ fontSize: '1.38rem', fontWeight: 800, marginTop: 4 }}>Serpente di Lettere</h3>
          <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.82, lineHeight: 1.45 }}>
            Collega lettere adiacenti in 8 direzioni per trovare le parole del tema e la Parola Regina dorata.
          </p>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontWeight: 700,
              fontSize: '0.88rem',
              marginTop: 4,
            }}
          >
            Esplora griglia <ArrowUpRight size={17} />
          </span>
        </button>
      </section>

      <div className="section-heading">
        <h2>Parole &amp; Tutte le Varianti</h2>
        <span className="chip">{SPICES.length} flavor in italiano</span>
      </div>

      <section className="games-grid">
        {SPICES.map((g) => (
          <button key={g.id} className="game-card" onClick={() => onSelectGame(g.id)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <M3OrganicBadge shape={g.shape} bg={g.bg} color={g.fg} size={46}>
                {g.icon}
              </M3OrganicBadge>
              <span className={`chip ${g.badgeClass ?? ''}`}>{g.badge}</span>
            </div>
            <h3>{g.name}</h3>
            <p>{g.desc}</p>
          </button>
        ))}
      </section>
    </div>
  );
};
