import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  HelpCircle,
  Home,
  Palette,
  Settings,
  Shuffle,
  TrendingUp,
  Type,
  Waves,
} from 'lucide-react';
import { GameId, NavSection, PaletteId } from '../types/game';
import { M3PaletteSwatch } from './M3Shapes';
import { Modal } from './Modal';

interface AppShellProps {
  currentGame: GameId;
  pageTitle: string;
  palette: PaletteId;
  onSelectPalette: (p: PaletteId) => void;
  onNavigate: (game: GameId) => void;
  onRandomGame: () => void;
  onOpenHelp: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  paletteSheetOpen: boolean;
  onTogglePaletteSheet: (open: boolean) => void;
  children: React.ReactNode;
}

export const PALETTE_OPTIONS: {
  id: PaletteId;
  label: string;
  sub: string;
  top: string;
  bl: string;
  br: string;
}[] = [
  { id: 'nord', label: 'Nord', sub: 'Predefinito · Blu nordico', top: '#88c0d0', bl: '#2e4b59', br: '#ebcb8b' },
  { id: 'macchiato', label: 'Catppuccin Macchiato', sub: 'Scuro morbido', top: '#8aadf4', bl: '#2f4166', br: '#f5a97f' },
  { id: 'frappe', label: 'Catppuccin Frappé', sub: 'Scuro pastello', top: '#ca9ee6', bl: '#2e4f4b', br: '#81c8be' },
  { id: 'latte', label: 'Catppuccin Latte', sub: 'Chiaro pastello', top: '#1e66f5', bl: '#d6e4ff', br: '#fe640b' },
  { id: 'pesca', label: 'Pesca & Lavanda', sub: 'Morbido fiorito', top: '#93465a', bl: '#ffd9e1', br: '#ecddff' },
  { id: 'cielo', label: 'Cielo & Miele', sub: 'Fresco arioso', top: '#25618a', bl: '#cae6ff', br: '#ffdf9f' },
];

const NAV_CATEGORIES: { section: NavSection; target: GameId; label: string; icon: React.ReactNode }[] = [
  { section: 'home', target: 'home', label: 'Home', icon: <Home size={20} /> },
  { section: 'parole', target: 'classic', label: 'Parole', icon: <Type size={20} /> },
  { section: 'ladder', target: 'ladder', label: 'Scaletta', icon: <TrendingUp size={20} /> },
  { section: 'snake', target: 'snake', label: 'Serpente', icon: <Waves size={20} /> },
];

function getActiveSection(game: GameId): NavSection {
  if (game === 'home') return 'home';
  if (game === 'ladder') return 'ladder';
  if (game === 'snake') return 'snake';
  return 'parole';
}

export const AppShell: React.FC<AppShellProps> = ({
  currentGame,
  pageTitle,
  palette,
  onSelectPalette,
  onNavigate,
  onRandomGame,
  onOpenHelp,
  onOpenStats,
  onOpenSettings,
  paletteSheetOpen,
  onTogglePaletteSheet,
  children,
}) => {
  const activeSection = getActiveSection(currentGame);

  return (
    <div className="m3-layout">
      {/* Desktop Navigation Rail — General Categories */}
      <aside className="m3-rail" aria-label="Categorie principali">
        <button
          type="button"
          className="m3-fab"
          onClick={onRandomGame}
          title="Gioco a sorpresa"
          aria-label="Gioco a sorpresa"
        >
          <Shuffle size={22} />
        </button>

        <nav className="m3-rail-nav">
          {NAV_CATEGORIES.map((item) => (
            <button
              key={item.section}
              type="button"
              className={`m3-nav-item ${activeSection === item.section ? 'active' : ''}`}
              onClick={() => onNavigate(item.target)}
              aria-current={activeSection === item.section ? 'page' : undefined}
            >
              <span className="m3-nav-pill">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="m3-rail-footer">
          <button
            type="button"
            className="m3-icon-btn"
            onClick={() => onTogglePaletteSheet(true)}
            title="Sfondo e Stile"
            aria-label="Sfondo e Stile"
          >
            <Palette size={20} />
          </button>
          <button
            type="button"
            className="m3-icon-btn"
            onClick={onOpenSettings}
            title="Impostazioni"
            aria-label="Impostazioni"
          >
            <Settings size={20} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="m3-content">
        <header className="m3-topbar">
          <div className="m3-topbar-left">
            {currentGame !== 'home' ? (
              <button
                type="button"
                className="m3-icon-btn"
                onClick={() => onNavigate('home')}
                aria-label="Torna alla Home"
                title="Home"
              >
                <ArrowLeft size={22} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Parolario Home"
                title="Parolario"
                style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, flexShrink: 0, color: 'var(--text)' }}
              >
                <svg viewBox="0 0 128 128" width={34} height={34} fill="none" aria-hidden="true">
                  <path
                    d="M28 94 V58 C28 37 44 22 64 22 C84 22 100 37 100 58 V94 C100 103 76 103 76 94 C76 103 52 103 52 94 C52 103 28 103 28 94 Z"
                    stroke="currentColor"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="50" cy="56" r="5.5" fill="currentColor" />
                  <circle cx="78" cy="56" r="5.5" fill="currentColor" />
                  <path
                    d="M55 69 Q64 76 73 69"
                    stroke="currentColor"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
            <span className="m3-topbar-title">{pageTitle}</span>
          </div>

          <div className="m3-topbar-right">
            <button
              type="button"
              className="m3-icon-btn tonal"
              onClick={() => onTogglePaletteSheet(true)}
              aria-label="Sfondo e Stile"
              title="Sfondo e Stile"
            >
              <Palette size={20} />
            </button>
            <button
              type="button"
              className="m3-icon-btn"
              onClick={onOpenHelp}
              aria-label="Come si gioca"
              title="Come si gioca"
            >
              <HelpCircle size={20} />
            </button>
            <button
              type="button"
              className="m3-icon-btn"
              onClick={onOpenStats}
              aria-label="Statistiche"
              title="Statistiche"
            >
              <BarChart3 size={20} />
            </button>
            <button
              type="button"
              className="m3-icon-btn"
              onClick={onOpenSettings}
              aria-label="Impostazioni"
              title="Impostazioni"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        <main className="m3-main">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar — General Categories */}
      <nav className="m3-bottom-nav" aria-label="Categorie principali">
        {NAV_CATEGORIES.map((item) => (
          <button
            key={item.section}
            type="button"
            className={`m3-nav-item ${activeSection === item.section ? 'active' : ''}`}
            onClick={() => onNavigate(item.target)}
            aria-current={activeSection === item.section ? 'page' : undefined}
          >
            <span className="m3-nav-pill">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Android "Wallpaper & Style" Bottom Sheet */}
      <Modal
        open={paletteSheetOpen}
        title="Sfondo e Stile"
        onClose={() => onTogglePaletteSheet(false)}
      >
        <p style={{ marginTop: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Scegli la palette dinamica Material You per tutta l’app.
        </p>
        <div className="palette-grid">
          {PALETTE_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`palette-option ${palette === p.id ? 'active' : ''}`}
              onClick={() => onSelectPalette(p.id)}
            >
              <M3PaletteSwatch
                top={p.top}
                bottomLeft={p.bl}
                bottomRight={p.br}
                active={palette === p.id}
              />
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{p.label}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.78 }}>{p.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};
