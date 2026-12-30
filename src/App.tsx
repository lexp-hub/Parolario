import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AllStats, GameId, PaletteId, ParoleFlavorId, UserSettings } from './types/game';
import {
  loadSettings,
  loadStats,
  markThemeCompleted,
  recordGameResult,
  resetAllStats,
  saveSettings,
} from './utils/storage';
import { AppShell } from './components/AppShell';
import { HomeHub } from './components/HomeHub';
import { ParoleFlavorBar } from './components/ParoleFlavorBar';
import { Modal } from './components/Modal';
import { M3Switch } from './components/M3Shapes';
import { ToastItem, ToastStack } from './components/Toast';
import { Confetti } from './components/Confetti';
import { HELP_CONTENT } from './components/helpContent';
import { ClassicWordle } from './games/ClassicWordle';
import { Word500Game } from './games/Word500Game';
import { MultiWordle } from './games/MultiWordle';
import { AbsurdleGame } from './games/AbsurdleGame';
import { FibbleGame } from './games/FibbleGame';
import { AntiwordleGame } from './games/AntiwordleGame';
import { WeaverGame } from './games/WeaverGame';
import { SpeedWordleGame } from './games/SpeedWordleGame';
import { WaffleGame } from './games/WaffleGame';
import { NerdleGame } from './games/NerdleGame';
import { LadderGame } from './games/LadderGame';
import { SnakeGame } from './games/SnakeGame';
import { LADDER_THEMES } from './data/ladderThemes';
import { SNAKE_THEMES } from './data/snakeThemes';

const GAME_LABELS: Record<Exclude<GameId, 'home'>, string> = {
  classic: 'Classico',
  word500: 'Parola500',
  multi: 'Multi-Parola',
  absurdle: 'Assurdle',
  fibble: 'Bugiardle',
  antiwordle: 'Contrario',
  weaver: 'Catena',
  speed: 'Lampo',
  waffle: 'Cialda',
  nerdle: 'Calcolando',
  ladder: 'Scaletta Misteriosa',
  snake: 'Serpente di Lettere',
};

const ALL_GAME_IDS = Object.keys(GAME_LABELS) as Exclude<GameId, 'home'>[];

function isParoleFlavor(game: GameId): game is ParoleFlavorId {
  return game !== 'home' && game !== 'ladder' && game !== 'snake';
}

export const App: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<GameId>('home');
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [stats, setStats] = useState<AllStats>(loadStats);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [celebrating, setCelebrating] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paletteSheetOpen, setPaletteSheetOpen] = useState(false);
  const toastSeq = useRef(1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentGame]);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', settings.palette);
    document.documentElement.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');
    saveSettings(settings);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const colors: Record<PaletteId, string> = {
        nord: '#242933',
        macchiato: '#1E2030',
        frappe: '#292C3C',
        latte: '#EFF1F5',
        pesca: '#FFF8F6',
        cielo: '#F6FAFF',
      };
      metaTheme.setAttribute('content', colors[settings.palette]);
    }
  }, [settings]);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const pushToast = useCallback((message: string) => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const triggerCelebrate = useCallback(() => {
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 2600);
  }, []);

  const handleFinish = useCallback(
    (gameId: Exclude<GameId, 'home'>, won: boolean, score?: number, dailyKey?: string) => {
      setStats((prev) => recordGameResult(prev, gameId, won, score, dailyKey));
    },
    []
  );

  const handleRandomGame = useCallback(() => {
    const pool = ALL_GAME_IDS.filter((g) => g !== currentGame);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? 'classic';
    setCurrentGame(pick);
    pushToast(`Sorpresa: ${GAME_LABELS[pick]}!`);
  }, [currentGame, pushToast]);

  const helpInfo = HELP_CONTENT[currentGame];
  const pageTitle =
    currentGame === 'home'
      ? 'Parolario'
      : isParoleFlavor(currentGame)
      ? `Parole · ${GAME_LABELS[currentGame]}`
      : GAME_LABELS[currentGame];

  return (
    <AppShell
      currentGame={currentGame}
      pageTitle={pageTitle}
      palette={settings.palette}
      onSelectPalette={(palette) => updateSettings({ palette })}
      onNavigate={setCurrentGame}
      onRandomGame={handleRandomGame}
      onOpenHelp={() => setHelpOpen(true)}
      onOpenStats={() => setStatsOpen(true)}
      onOpenSettings={() => setSettingsOpen(true)}
      paletteSheetOpen={paletteSheetOpen}
      onTogglePaletteSheet={setPaletteSheetOpen}
    >
      <ToastStack toasts={toasts} />
      <Confetti active={celebrating} />

      {currentGame === 'home' && <HomeHub stats={stats} onSelectGame={setCurrentGame} />}

      {isParoleFlavor(currentGame) && (
        <ParoleFlavorBar active={currentGame} onSelect={(id) => setCurrentGame(id)} />
      )}

      {currentGame === 'classic' && (
        <ClassicWordle
          settings={settings}
          onUpdateSettings={updateSettings}
          onToast={pushToast}
          onFinish={(won, score, dailyKey) => handleFinish('classic', won, score, dailyKey)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'word500' && (
        <Word500Game
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score, dailyKey) => handleFinish('word500', won, score, dailyKey)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'multi' && (
        <MultiWordle
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('multi', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'absurdle' && (
        <AbsurdleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('absurdle', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'fibble' && (
        <FibbleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('fibble', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'antiwordle' && (
        <AntiwordleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('antiwordle', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'weaver' && (
        <WeaverGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('weaver', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'speed' && (
        <SpeedWordleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('speed', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'waffle' && (
        <WaffleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score) => handleFinish('waffle', won, score)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'nerdle' && (
        <NerdleGame
          settings={settings}
          onToast={pushToast}
          onFinish={(won, score, dailyKey) => handleFinish('nerdle', won, score, dailyKey)}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'ladder' && (
        <LadderGame
          settings={settings}
          completedIds={stats.ladderCompletedIds}
          onThemeComplete={(themeId, score) => {
            setStats((prev) => {
              const s1 = markThemeCompleted(prev, 'ladder', themeId);
              return recordGameResult(s1, 'ladder', true, score);
            });
          }}
          onToast={pushToast}
          onCelebrate={triggerCelebrate}
        />
      )}

      {currentGame === 'snake' && (
        <SnakeGame
          settings={settings}
          completedIds={stats.snakeCompletedIds}
          onThemeComplete={(themeId) => {
            setStats((prev) => {
              const s1 = markThemeCompleted(prev, 'snake', themeId);
              return recordGameResult(s1, 'snake', true);
            });
          }}
          onToast={pushToast}
          onCelebrate={triggerCelebrate}
        />
      )}

      {/* Help Bottom Sheet */}
      <Modal open={helpOpen} title={helpInfo.title} onClose={() => setHelpOpen(false)}>
        <p style={{ marginTop: 0, color: 'var(--text-muted)', lineHeight: 1.5 }}>{helpInfo.summary}</p>
        <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.45 }}>
          {helpInfo.rules.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-pill btn-primary btn-sm" onClick={() => setHelpOpen(false)}>
            Ho capito
          </button>
        </div>
      </Modal>

      {/* Stats Bottom Sheet */}
      <Modal open={statsOpen} title="Le tue Statistiche" onClose={() => setStatsOpen(false)}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <div className="stat-widget" style={{ flex: 1 }}>
            <div className="stat-widget-num">
              {stats.ladderCompletedIds.length}/{LADDER_THEMES.length}
            </div>
            <div className="stat-widget-label">Scalette</div>
          </div>
          <div className="stat-widget" style={{ flex: 1 }}>
            <div className="stat-widget-num">
              {stats.snakeCompletedIds.length}/{SNAKE_THEMES.length}
            </div>
            <div className="stat-widget-label">Serpenti</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALL_GAME_IDS.map((gid) => {
            const st = stats.games[gid];
            return (
              <div
                key={gid}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 20,
                  background: 'var(--surface)',
                }}
              >
                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{GAME_LABELS[gid]}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                  {st ? `${st.won}/${st.played} vinte · serie ${st.maxStreak}` : 'Nessuna partita'}
                </span>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Settings Bottom Sheet */}
      <Modal open={settingsOpen} title="Impostazioni" onClose={() => setSettingsOpen(false)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 18px',
              borderRadius: 24,
              background: 'var(--surface)',
            }}
          >
            <div>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Eye size={17} /> Alto Contrasto
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Colori Arancione e Blu per daltonismo
              </div>
            </div>
            <M3Switch
              checked={settings.highContrast}
              onToggle={() => updateSettings({ highContrast: !settings.highContrast })}
              label="Alto Contrasto"
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 18px',
              borderRadius: 24,
              background: 'var(--surface)',
            }}
          >
            <div>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7 }}>
                {settings.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />} Suoni morbidi
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Leggeri feedback audio al tocco
              </div>
            </div>
            <M3Switch
              checked={settings.soundEnabled}
              onToggle={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              label="Suoni morbidi"
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 18px',
              borderRadius: 24,
              background: 'var(--surface)',
            }}
          >
            <div>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 7 }}>
                <RotateCcw size={17} /> Azzera statistiche
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Cancella punteggi e temi completati
              </div>
            </div>
            <button
              className="btn-pill btn-sm btn-secondary"
              onClick={() => {
                setStats(resetAllStats());
                pushToast('Statistiche azzerate');
              }}
            >
              Azzera
            </button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
};

export default App;
