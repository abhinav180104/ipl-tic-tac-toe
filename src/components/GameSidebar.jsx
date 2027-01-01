import { useEffect } from 'react';
import {
  Grid3X3,
  LayoutGrid,
  ListOrdered,
  Target,
  Route,
  UsersRound,
  Home,
  ChevronRight,
  X,
} from 'lucide-react';

const SIDEBAR_GAMES = [
  {
    id: 'grid',
    num: '01',
    label: 'IPL Grid',
    subtitle: '3×3 Tic-Tac-Toe',
    icon: Grid3X3,
    iconIdle: 'bg-[#166534]/10 dark:bg-emerald-500/15 text-[#166534] dark:text-emerald-400',
    iconActive: 'bg-[#166534] dark:bg-emerald-500 text-white shadow-xs',
    activeTitle: 'text-[#14532D] dark:text-emerald-300',
    chevronActive: 'text-[#166534] dark:text-emerald-400',
  },
  {
    id: 'bingo',
    num: '02',
    label: 'IPL Bingo',
    subtitle: '4×4 Card Matching',
    icon: LayoutGrid,
    iconIdle: 'bg-[#6D28D9]/10 dark:bg-violet-500/15 text-[#6D28D9] dark:text-violet-400',
    iconActive: 'bg-[#6D28D9] dark:bg-violet-500 text-white shadow-xs',
    activeTitle: 'text-[#5B21B6] dark:text-violet-300',
    chevronActive: 'text-[#6D28D9] dark:text-violet-400',
  },
  {
    id: 'tenable',
    num: '03',
    label: 'IPL Tenable',
    subtitle: 'Top-10 · 3 Wickets',
    icon: ListOrdered,
    iconIdle: 'bg-[#B45309]/10 dark:bg-amber-500/15 text-[#B45309] dark:text-amber-400',
    iconActive: 'bg-[#B45309] dark:bg-amber-500 text-white shadow-xs',
    activeTitle: 'text-[#92400E] dark:text-amber-300',
    chevronActive: 'text-[#B45309] dark:text-amber-400',
  },
  {
    id: 'contexto',
    num: '04',
    label: 'IPL Contexto',
    subtitle: 'Similarity Hunt',
    icon: Target,
    iconIdle: 'bg-[#0369A1]/10 dark:bg-sky-500/15 text-[#0369A1] dark:text-sky-400',
    iconActive: 'bg-[#0369A1] dark:bg-sky-500 text-white shadow-xs',
    activeTitle: 'text-[#0369A1] dark:text-sky-300',
    chevronActive: 'text-[#0369A1] dark:text-sky-400',
  },
  {
    id: 'careerpath',
    num: '05',
    label: 'IPL Career Path',
    subtitle: 'Franchise Timeline',
    icon: Route,
    iconIdle: 'bg-[#BE123C]/10 dark:bg-rose-500/15 text-[#BE123C] dark:text-rose-400',
    iconActive: 'bg-[#BE123C] dark:bg-rose-500 text-white shadow-xs',
    activeTitle: 'text-[#BE123C] dark:text-rose-300',
    chevronActive: 'text-[#BE123C] dark:text-rose-400',
  },
  {
    id: 'missingxi',
    num: '06',
    label: 'IPL Missing XI',
    subtitle: 'Iconic XIs · 5 Wickets',
    icon: UsersRound,
    iconIdle: 'bg-[#4338CA]/10 dark:bg-indigo-500/15 text-[#4338CA] dark:text-indigo-400',
    iconActive: 'bg-[#4338CA] dark:bg-indigo-500 text-white shadow-xs',
    activeTitle: 'text-[#3730A3] dark:text-indigo-300',
    chevronActive: 'text-[#4338CA] dark:text-indigo-400',
  },
];

function BrandWordmark({ size = 'lg' }) {
  const isCompact = size === 'sm';
  return (
    <>
      <span
        className={`inline-flex ${
          isCompact ? 'h-7 w-7' : 'h-8 w-8'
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

function SidebarContent({ activeGame, onSelectGame, onClose }) {
  const handlePick = (id) => {
    onSelectGame(id);
    if (onClose) onClose();
  };

  const isHub = activeGame === 'hub';

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => handlePick('hub')}
          className={`group w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left border transition-all duration-150 cursor-pointer ${
            isHub
              ? 'bg-[#FBF8F1] dark:bg-white/[0.07] border-[#D6CEBC] dark:border-white/15 shadow-xs'
              : 'border-transparent hover:bg-[#EAE2D1]/80 dark:hover:bg-white/[0.04]'
          }`}
        >
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
              isHub
                ? 'bg-[#14532D] dark:bg-emerald-500 text-white shadow-xs'
                : 'bg-[#14532D]/10 dark:bg-white/10 text-[#14532D] dark:text-slate-300'
            }`}
          >
            <Home className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div
              className={`text-xs font-bold leading-tight ${
                isHub
                  ? 'text-[#14532D] dark:text-emerald-300'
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
            className={`h-3.5 w-3.5 shrink-0 transition-transform ${
              isHub
                ? 'text-[#166534] dark:text-emerald-400 translate-x-0'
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
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handlePick(game.id)}
                className={`group w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left border transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#FBF8F1] dark:bg-white/[0.07] border-[#D6CEBC] dark:border-white/15 shadow-xs'
                    : 'border-transparent hover:bg-[#EAE2D1]/80 dark:hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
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
                  </div>
                </div>
                {isActive ? (
                  <ChevronRight className={`h-3.5 w-3.5 shrink-0 ${game.chevronActive}`} />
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
      </div>
    </div>
  );
}

export default function GameSidebar({
  activeGame,
  onSelectGame,
  mobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onCloseMobile) onCloseMobile();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 self-stretch flex-col border-r border-[#D5CCB8] dark:border-white/10 bg-[#F2EDE1]/85 dark:bg-[#0B111E]/75 backdrop-blur-xl">
        {/* Aligned h-14 Brand Header matching Navbar */}
        <div className="sticky top-[2px] z-30 h-14 shrink-0 px-4 flex items-center border-b border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex items-center gap-2.5 whitespace-nowrap cursor-pointer hover:opacity-90 transition"
          >
            <BrandWordmark />
          </button>
        </div>

        <div className="flex-1 p-3">
          <div className="lg:sticky lg:top-[70px]">
            <SidebarContent activeGame={activeGame} onSelectGame={onSelectGame} />
          </div>
        </div>

        {/* Aligned h-12 Bottom Bar matching Footer */}
        <div className="mt-auto h-12 shrink-0 px-4 flex items-center border-t border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Data through IPL 2026
        </div>
      </aside>

      {/* Mobile Slide-out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-[#F4EFE4]/96 dark:bg-[#0B111E]/95 backdrop-blur-xl border-r border-[#D5CCB8] dark:border-white/10 p-3 flex flex-col shadow-2xl">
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
                className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-[#EAE2D1] dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent
                activeGame={activeGame}
                onSelectGame={onSelectGame}
                onClose={onCloseMobile}
              />
            </div>
            <div className="mt-auto pt-3 border-t border-[#DED6C4] dark:border-white/10 px-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Data through IPL 2026
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
