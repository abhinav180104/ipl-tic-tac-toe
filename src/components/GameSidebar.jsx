import { Grid3X3, LayoutGrid, ListOrdered, Target, Route, Home, X } from 'lucide-react';

const SIDEBAR_GAMES = [
  {
    id: 'grid',
    label: 'IPL Grid',
    subtitle: '3×3 Tic-Tac-Toe',
    icon: Grid3X3,
    activeWrap:
      'border-l-[3px] border-l-[#166534] dark:border-l-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40',
    activeIcon: 'text-[#166534] dark:text-emerald-400',
    activeTitle: 'text-[#14532D] dark:text-emerald-300',
  },
  {
    id: 'bingo',
    label: 'IPL Bingo',
    subtitle: '4×4 Card Matching',
    icon: LayoutGrid,
    activeWrap:
      'border-l-[3px] border-l-[#7C3AED] dark:border-l-violet-400 bg-violet-50/80 dark:bg-violet-950/40',
    activeIcon: 'text-[#7C3AED] dark:text-violet-400',
    activeTitle: 'text-[#5B21B6] dark:text-violet-300',
  },
  {
    id: 'tenable',
    label: 'IPL Tenable',
    subtitle: 'Top-10 · 3 Lives',
    icon: ListOrdered,
    activeWrap:
      'border-l-[3px] border-l-[#B45309] dark:border-l-amber-400 bg-amber-50/80 dark:bg-amber-950/35',
    activeIcon: 'text-[#B45309] dark:text-amber-400',
    activeTitle: 'text-[#92400E] dark:text-amber-300',
  },
  {
    id: 'contexto',
    label: 'IPL Contexto',
    subtitle: 'Similarity Hunt',
    icon: Target,
    activeWrap:
      'border-l-[3px] border-l-[#0284C7] dark:border-l-sky-400 bg-sky-50/80 dark:bg-sky-950/35',
    activeIcon: 'text-[#0284C7] dark:text-sky-400',
    activeTitle: 'text-[#0369A1] dark:text-sky-300',
  },
  {
    id: 'careerpath',
    label: 'IPL Career Path',
    subtitle: 'Franchise Timeline',
    icon: Route,
    activeWrap:
      'border-l-[3px] border-l-[#E11D48] dark:border-l-rose-400 bg-rose-50/80 dark:bg-rose-950/35',
    activeIcon: 'text-[#E11D48] dark:text-rose-400',
    activeTitle: 'text-[#BE123C] dark:text-rose-300',
  },
];

function SidebarContent({ activeGame, onSelectGame, onClose }) {
  const handlePick = (id) => {
    onSelectGame(id);
    if (onClose) onClose();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => handlePick('hub')}
          className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition cursor-pointer ${
            activeGame === 'hub'
              ? 'border-l-[3px] border-l-[#14532D] dark:border-l-emerald-400 bg-[#F6F5F0] dark:bg-[#0F1216] text-slate-900 dark:text-white'
              : 'border-l-[3px] border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-[#F6F5F0] dark:hover:bg-[#1E232B] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold leading-tight">All Games</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Game Hub</div>
          </div>
        </button>

        <div className="pt-3 pb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Games
        </div>

        <div className="space-y-1">
          {SIDEBAR_GAMES.map((game) => {
            const Icon = game.icon;
            const isActive = activeGame === game.id;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handlePick(game.id)}
                className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition cursor-pointer ${
                  isActive
                    ? game.activeWrap
                    : 'border-l-[3px] border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-[#F6F5F0] dark:hover:bg-[#1E232B] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? game.activeIcon : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <div className="min-w-0">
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
  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 self-stretch flex-col border-r border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B111E]/75 backdrop-blur-xl">
        {/* Aligned h-14 Brand Header matching Navbar */}
        <div className="sticky top-[2px] z-30 h-14 shrink-0 px-4 flex items-center border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#090E18]/80 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex items-center gap-2.5 whitespace-nowrap cursor-pointer hover:opacity-90 transition"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-[0_0_16px_-3px_rgba(16,185,129,0.65)] shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="currentColor"
                aria-hidden="true"
              >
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
            <span className="font-display text-xl font-extrabold uppercase tracking-tight bg-gradient-to-r from-slate-900 to-emerald-800 dark:from-white dark:to-emerald-200 bg-clip-text text-transparent">
              IPL Games
            </span>
            <span className="inline-flex items-center rounded-md border border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/5 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-slate-600 dark:text-slate-300">
              08–26
            </span>
          </button>
        </div>

        <div className="flex-1 p-3">
          <div className="lg:sticky lg:top-[70px]">
            <SidebarContent activeGame={activeGame} onSelectGame={onSelectGame} />
          </div>
        </div>

        {/* Aligned h-12 Bottom Bar matching Footer */}
        <div className="mt-auto h-12 shrink-0 px-4 flex items-center border-t border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#090E18]/80 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Data through IPL 2026
        </div>
      </aside>

      {/* Mobile Slide-out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-white/95 dark:bg-[#0B111E]/95 backdrop-blur-xl border-r border-slate-200/80 dark:border-white/10 p-3 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-[#E7E4DC] dark:border-[#242933]">
              <span className="font-display text-lg font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                IPL Games
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#242933] hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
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
            <div className="mt-auto pt-3 border-t border-slate-200/80 dark:border-white/10 px-2.5 text-[10px] text-slate-500 dark:text-slate-400">
              Data through IPL 2026
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
