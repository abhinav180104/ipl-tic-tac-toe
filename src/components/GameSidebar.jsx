import { useState, useEffect, useMemo } from 'react';
import {
  Grid3X3,
  LayoutGrid,
  ListOrdered,
  Target,
  Route,
  UsersRound,
  Home,
  ChevronRight,
  Search,
  Shuffle,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  HelpCircle,
  X,
} from 'lucide-react';
import { loadBingoStats } from '../utils/bingoEngine.js';
import { loadTenableProgress } from '../utils/tenableEngine.js';
import { loadContextoStats } from '../utils/contextoEngine.js';
import { loadCareerPathStats } from '../utils/careerPathEngine.js';
import { loadMissingXiProgress } from '../utils/missingXiEngine.js';

const SIDEBAR_COLLAPSE_KEY = 'ipl-sidebar-collapsed';

const SIDEBAR_GAMES = [
  {
    id: 'grid',
    num: '01',
    label: 'IPL Grid',
    subtitle: '3×3 Tic-Tac-Toe',
    icon: Grid3X3,
    iconIdle: 'bg-[#166534]/10 dark:bg-emerald-500/15 text-[#166534] dark:text-emerald-400',
    iconActive: 'bg-[#166534] dark:bg-emerald-500 text-white shadow-xs',
    accentBar: 'bg-[#166534] dark:bg-emerald-400',
    activeTitle: 'text-[#14532D] dark:text-emerald-300',
    chevronActive: 'text-[#166534] dark:text-emerald-400',
    ringActive: 'ring-1 ring-[#166534]/30 dark:ring-emerald-400/35',
  },
  {
    id: 'bingo',
    num: '02',
    label: 'IPL Bingo',
    subtitle: '4×4 Card Matching',
    icon: LayoutGrid,
    iconIdle: 'bg-[#6D28D9]/10 dark:bg-violet-500/15 text-[#6D28D9] dark:text-violet-400',
    iconActive: 'bg-[#6D28D9] dark:bg-violet-500 text-white shadow-xs',
    accentBar: 'bg-[#6D28D9] dark:bg-violet-400',
    activeTitle: 'text-[#5B21B6] dark:text-violet-300',
    chevronActive: 'text-[#6D28D9] dark:text-violet-400',
    ringActive: 'ring-1 ring-[#6D28D9]/30 dark:ring-violet-400/35',
  },
  {
    id: 'tenable',
    num: '03',
    label: 'IPL Tenable',
    subtitle: 'Top-10 · 3 Wickets',
    icon: ListOrdered,
    iconIdle: 'bg-[#B45309]/10 dark:bg-amber-500/15 text-[#B45309] dark:text-amber-400',
    iconActive: 'bg-[#B45309] dark:bg-amber-500 text-white shadow-xs',
    accentBar: 'bg-[#B45309] dark:bg-amber-400',
    activeTitle: 'text-[#92400E] dark:text-amber-300',
    chevronActive: 'text-[#B45309] dark:text-amber-400',
    ringActive: 'ring-1 ring-[#B45309]/30 dark:ring-amber-400/35',
  },
  {
    id: 'contexto',
    num: '04',
    label: 'IPL Contexto',
    subtitle: 'Similarity Hunt',
    icon: Target,
    iconIdle: 'bg-[#0369A1]/10 dark:bg-sky-500/15 text-[#0369A1] dark:text-sky-400',
    iconActive: 'bg-[#0369A1] dark:bg-sky-500 text-white shadow-xs',
    accentBar: 'bg-[#0369A1] dark:bg-sky-400',
    activeTitle: 'text-[#0369A1] dark:text-sky-300',
    chevronActive: 'text-[#0369A1] dark:text-sky-400',
    ringActive: 'ring-1 ring-[#0369A1]/30 dark:ring-sky-400/35',
  },
  {
    id: 'careerpath',
    num: '05',
    label: 'IPL Career Path',
    subtitle: 'Franchise Timeline',
    icon: Route,
    iconIdle: 'bg-[#BE123C]/10 dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-400',
    iconActive: 'bg-[#BE123C] dark:bg-rose-500 text-white shadow-xs',
    accentBar: 'bg-[#BE123C] dark:bg-rose-400',
    activeTitle: 'text-[#BE123C] dark:text-rose-300',
    chevronActive: 'text-[#BE123C] dark:text-rose-400',
    ringActive: 'ring-1 ring-[#BE123C]/30 dark:ring-rose-400/35',
  },
  {
    id: 'missingxi',
    num: '06',
    label: 'IPL Missing XI',
    subtitle: 'Iconic XIs · 5 Wickets',
    icon: UsersRound,
    iconIdle: 'bg-[#4338CA]/10 dark:bg-indigo-500/15 text-[#4338CA] dark:text-indigo-400',
    iconActive: 'bg-[#4338CA] dark:bg-indigo-500 text-white shadow-xs',
    accentBar: 'bg-[#4338CA] dark:bg-indigo-400',
    activeTitle: 'text-[#3730A3] dark:text-indigo-300',
    chevronActive: 'text-[#4338CA] dark:text-indigo-400',
    ringActive: 'ring-1 ring-[#4338CA]/30 dark:ring-indigo-400/35',
  },
];

function LogoMark({ size = 'md' }) {
  return (
    <span
      className={`inline-flex ${
        size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
      } items-center justify-center rounded-lg bg-[#166534] dark:bg-emerald-600 text-white shrink-0 shadow-xs`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="5.5" height="5.5" rx="1" />
        <rect x="9.25" y="2" width="5.5" height="5.5" rx="1" />
        <rect x="16.5" y="2" width="5.5" height="5.5" rx="1" />
        <rect x="2" y="9.25" width="5.5" height="5.5" rx="1" />
        <rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" opacity="0.4" />
        <rect x="16.5" y="9.25" width="5.5" height="5.5" rx="1" />
        <rect x="2" y="16.5" width="5.5" height="5.5" rx="1" />
        <rect x="9.25" y="16.5" width="5.5" height="5.5" rx="1" />
        <rect x="16.5" y="16.5" width="5.5" height="5.5" rx="1" />
      </svg>
    </span>
  );
}

function BrandWordmark({ size = 'lg' }) {
  const isCompact = size === 'sm';
  return (
    <>
      <LogoMark size={isCompact ? 'sm' : 'md'} />
      <span
        className={`font-display ${
          isCompact ? 'text-lg' : 'text-xl'
        } font-semibold tracking-tight text-slate-900 dark:text-white leading-none`}
      >
        IPL{' '}
        <span className="italic font-medium text-[#166534] dark:text-emerald-400">
          Games
        </span>
      </span>
    </>
  );
}

function RailTooltip({ label, subtitle, badge }) {
  return (
    <div className="pointer-events-none invisible opacity-0 -translate-x-1 group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:visible group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 whitespace-nowrap rounded-xl border border-[#D6CEBC] dark:border-white/15 bg-[#FBF8F1] dark:bg-[#111827] px-3 py-1.5 shadow-xl">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-900 dark:text-white">{label}</span>
        {badge && (
          <span className="rounded bg-[#EFE9DC] dark:bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            {badge}
          </span>
        )}
      </div>
      {subtitle && (
        <div className="text-[10px] text-slate-500 dark:text-slate-400">{subtitle}</div>
      )}
    </div>
  );
}

function readProgressSnapshot() {
  const bingo = loadBingoStats();
  const bingoWins =
    (bingo.easy?.wins || 0) + (bingo.medium?.wins || 0) + (bingo.hard?.wins || 0);

  const tenable = loadTenableProgress();
  const tenableSolved = Object.values(tenable).filter((e) => e?.completed).length;

  const contexto = loadContextoStats();
  const contextoWins = contexto.totalWins || 0;

  const career = loadCareerPathStats();
  const careerSolved = career.totalSolved || 0;

  const missing = loadMissingXiProgress();
  const missingSolved = Object.values(missing).filter((e) => e?.completed).length;

  return {
    badges: {
      bingo: bingoWins > 0 ? `${bingoWins}W` : null,
      tenable: tenableSolved > 0 ? `${tenableSolved}/45` : null,
      contexto: contextoWins > 0 ? `${contextoWins}W` : null,
      careerpath: careerSolved > 0 ? `${careerSolved} solved` : null,
      missingxi: missingSolved > 0 ? `${missingSolved}/34` : null,
    },
  };
}

function SidebarContent({
  activeGame,
  onSelectGame,
  onClose,
  collapsed = false,
  onOpenPalette,
  progress,
}) {
  const handlePick = (id) => {
    onSelectGame(id);
    if (onClose) onClose();
  };

  const handleRandomGame = () => {
    const pool = SIDEBAR_GAMES.filter((g) => g.id !== activeGame);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || SIDEBAR_GAMES[0];
    handlePick(chosen.id);
  };

  const isHub = activeGame === 'hub';

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 h-full">
        {onOpenPalette && (
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Quick Switch (Cmd+K)"
            className="group relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6CEBC] dark:border-white/10 bg-[#EAE2D1]/70 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-[#FBF8F1] dark:hover:bg-white/[0.09] hover:text-slate-900 dark:hover:text-white transition active:scale-95 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <RailTooltip label="Quick Switch" subtitle="Press ⌘K" />
          </button>
        )}

        <button
          type="button"
          onClick={() => handlePick('hub')}
          aria-label="All Games (Game Hub)"
          aria-current={isHub ? 'page' : undefined}
          className={`group relative inline-flex h-10 w-10 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer ${
            isHub
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-sm ring-1 ring-slate-900/20 dark:ring-white/30'
              : 'bg-slate-900/8 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-900/15 dark:hover:bg-white/[0.12]'
          }`}
        >
          <Home className="h-4 w-4" />
          <RailTooltip label="All Games" subtitle="Game Hub" />
        </button>

        <div className="w-6 h-px bg-[#D5CCB8] dark:bg-white/10 my-0.5" />

        <div className="flex flex-col items-center gap-1.5">
          {SIDEBAR_GAMES.map((game) => {
            const Icon = game.icon;
            const isActive = activeGame === game.id;
            const badge = progress.badges[game.id];
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handlePick(game.id)}
                aria-label={game.label}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative inline-flex h-10 w-10 items-center justify-center rounded-xl transition active:scale-95 cursor-pointer ${
                  isActive ? `${game.iconActive} ${game.ringActive}` : `${game.iconIdle} hover:scale-105`
                }`}
              >
                <Icon className="h-4 w-4" />
                {badge && !isActive && (
                  <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                )}
                <RailTooltip label={game.label} subtitle={game.subtitle} badge={badge} />
              </button>
            );
          })}
        </div>

        <div className="w-6 h-px bg-[#D5CCB8] dark:bg-white/10 my-0.5" />

        <button
          type="button"
          onClick={handleRandomGame}
          aria-label="Play Random Game"
          className="group relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFC5B1] dark:border-white/20 bg-[#FBF8F1] dark:bg-white/[0.08] text-slate-900 dark:text-white shadow-xs hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-slate-100 dark:hover:text-slate-950 transition active:scale-95 cursor-pointer"
        >
          <Shuffle className="h-4 w-4" />
          <RailTooltip label="Random Game" subtitle="Pick a surprise mode" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-1.5">
        {/* Recessed Quick Switch trigger */}
        {onOpenPalette && (
          <button
            type="button"
            onClick={() => {
              onOpenPalette();
              if (onClose) onClose();
            }}
            className="w-full mb-2 flex items-center gap-2 rounded-xl border border-[#D6CEBC] dark:border-white/10 bg-[#EAE2D1]/65 dark:bg-white/[0.04] hover:bg-[#FBF8F1] dark:hover:bg-white/[0.08] px-2.5 py-2 text-xs text-slate-500 dark:text-slate-400 transition active:scale-[0.985] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 text-left font-medium">Quick switch…</span>
            <kbd className="hidden sm:inline-block rounded border border-[#CFC5B1] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-500 dark:text-slate-400">
              ⌘K
            </kbd>
          </button>
        )}

        <button
          type="button"
          onClick={() => handlePick('hub')}
          aria-current={isHub ? 'page' : undefined}
          className={`relative group w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left border transition-all duration-150 active:scale-[0.985] cursor-pointer ${
            isHub
              ? 'bg-[#FBF8F1] dark:bg-white/[0.08] border-[#D6CEBC] dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(56,42,22,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_12px_-4px_rgba(0,0,0,0.5)]'
              : 'border-transparent hover:bg-[#EAE2D1]/75 dark:hover:bg-white/[0.04]'
          }`}
        >
          {isHub && (
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-slate-900 dark:bg-slate-200"
              aria-hidden="true"
            />
          )}
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-150 group-hover:scale-105 ${
              isHub
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs'
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Home className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div
              className={`text-xs font-bold leading-tight ${
                isHub
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              All Games
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              Game Hub
            </div>
          </div>
          <ChevronRight
            className={`h-3.5 w-3.5 shrink-0 transition-all ${
              isHub
                ? 'text-slate-900 dark:text-slate-200 translate-x-0'
                : 'text-slate-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
            }`}
          />
        </button>

        <div className="pt-3 pb-1 px-1 flex items-center justify-between border-b border-[#DED6C4] dark:border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Games
          </span>
          <span className="font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            06
          </span>
        </div>

        <div className="pt-1 space-y-1">
          {SIDEBAR_GAMES.map((game) => {
            const Icon = game.icon;
            const isActive = activeGame === game.id;
            const badge = progress.badges[game.id];
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handlePick(game.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative group w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left border transition-all duration-150 active:scale-[0.985] cursor-pointer ${
                  isActive
                    ? 'bg-[#FBF8F1] dark:bg-white/[0.08] border-[#D6CEBC] dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(56,42,22,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_12px_-4px_rgba(0,0,0,0.5)]'
                    : 'border-transparent hover:bg-[#EAE2D1]/75 dark:hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full ${game.accentBar}`}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-150 group-hover:scale-105 ${
                    isActive ? game.iconActive : game.iconIdle
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-xs font-bold leading-tight truncate ${
                      isActive ? game.activeTitle : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {game.label}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {game.subtitle}
                    {badge && (
                      <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                        {' '}· {badge}
                      </span>
                    )}
                  </div>
                </div>
                {isActive ? (
                  <span className={`font-mono text-[10px] font-bold shrink-0 ${game.chevronActive}`}>
                    {game.num}
                  </span>
                ) : (
                  <span className="relative flex h-4 w-5 shrink-0 items-center justify-end">
                    <span className="font-mono text-[10px] font-medium text-slate-400 dark:text-slate-500 group-hover:opacity-0 transition-opacity">
                      {game.num}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-400 absolute opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* High-contrast Random Game Row directly below the 6 games */}
        <div className="mt-2.5 pt-2.5 border-t border-[#DED6C4] dark:border-white/10">
          <button
            type="button"
            onClick={handleRandomGame}
            className="group w-full flex items-center gap-2.5 rounded-xl border border-[#CFC5B1] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/[0.11] hover:border-slate-400 dark:hover:border-white/30 px-2.5 py-2 text-left shadow-xs transition active:scale-[0.985] cursor-pointer"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs transition-transform duration-150 group-hover:scale-105">
              <Shuffle className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold leading-tight text-slate-900 dark:text-white">
                Random Game
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Pick a surprise mode
              </div>
            </div>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GameSidebar({
  activeGame,
  onSelectGame,
  mobileOpen,
  onCloseMobile,
  onOpenPalette,
  theme,
  onToggleTheme,
  onOpenHelp,
}) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  // Global Cmd+B / Ctrl+B shortcut to toggle sidebar rail
  useEffect(() => {
    const handleToggleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCollapsed((v) => !v);
      }
    };
    window.addEventListener('keydown', handleToggleKey);
    return () => window.removeEventListener('keydown', handleToggleKey);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onCloseMobile) onCloseMobile();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileOpen, onCloseMobile]);

  const progress = useMemo(
    () => readProgressSnapshot(),
    // Re-read localStorage whenever active game or drawer visibility changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeGame, mobileOpen]
  );

  const isDark = theme === 'dark';

  return (
    <>
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 self-stretch flex-col border-r border-[#D5CCB8] dark:border-white/10 bg-[#F2EDE1]/85 dark:bg-[#0B111E]/75 backdrop-blur-xl transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {/* Aligned h-14 Brand Header matching Navbar */}
        <div
          className={`sticky top-[2px] z-30 h-14 shrink-0 flex items-center border-b border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 backdrop-blur-xl ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar (⌘B)"
              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-[#166534] hover:text-white hover:border-[#166534] dark:hover:bg-emerald-600 dark:hover:border-emerald-500 shadow-xs transition active:scale-95 cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
              <RailTooltip label="Expand sidebar" subtitle="Press ⌘B" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onSelectGame('hub')}
                className="flex items-center gap-2.5 whitespace-nowrap cursor-pointer hover:opacity-90 transition"
              >
                <BrandWordmark />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar (⌘B)"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-[#EAE2D1] dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition active:scale-95 cursor-pointer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Sticky inner viewport container */}
        <div className="flex-1 p-3">
          <div className="lg:sticky lg:top-[70px] lg:h-[calc(100vh-134px)] flex flex-col">
            <SidebarContent
              activeGame={activeGame}
              onSelectGame={onSelectGame}
              collapsed={collapsed}
              onOpenPalette={onOpenPalette}
              progress={progress}
            />
          </div>
        </div>

        {/* Aligned h-12 Bottom Bar matching Footer */}
        <div
          className={`mt-auto h-12 shrink-0 flex items-center border-t border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={() => onSelectGame('hub')}
              aria-label="IPL Games Home"
              className="group relative cursor-pointer hover:opacity-90 transition active:scale-95"
            >
              <LogoMark size="sm" />
              <RailTooltip label="IPL Games" subtitle="Back to Hub" />
            </button>
          ) : (
            <>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                IPL 2026 Data
              </span>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Toggle sidebar (⌘B)"
                className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              >
                ⌘B
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Animated Slide-out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[#F4EFE4]/97 dark:bg-[#0B111E]/96 backdrop-blur-xl border-r border-[#D5CCB8] dark:border-white/10 p-3 flex flex-col shadow-2xl animate-drawer-in">
            <div className="flex items-center justify-between px-1 pb-3 mb-2.5 border-b border-[#DED6C4] dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  onSelectGame('hub');
                  if (onCloseMobile) onCloseMobile();
                }}
                className="flex items-center gap-2 cursor-pointer"
              >
                <BrandWordmark size="sm" />
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-[#EAE2D1] dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition active:scale-95 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent
                activeGame={activeGame}
                onSelectGame={onSelectGame}
                onClose={onCloseMobile}
                onOpenPalette={onOpenPalette}
                progress={progress}
              />
            </div>

            {/* Thumb-friendly quick actions footer */}
            <div className="mt-3 pt-2.5 border-t border-[#DED6C4] dark:border-white/10 flex items-center gap-2">
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-white/12 bg-[#FBF8F1] dark:bg-white/[0.05] px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition active:scale-95 cursor-pointer"
                >
                  {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-sky-600" />}
                  <span>{isDark ? 'Light' : 'Dark'}</span>
                </button>
              )}
              {onOpenHelp && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenHelp();
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-white/12 bg-[#FBF8F1] dark:bg-white/[0.05] px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition active:scale-95 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Rules</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
