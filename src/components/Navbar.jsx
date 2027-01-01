import {
  HelpCircle,
  Sun,
  Moon,
  Github,
  Linkedin,
  Menu,
  Home,
  Grid3X3,
  LayoutGrid,
  ListOrdered,
  Target,
  Route,
  UsersRound,
} from 'lucide-react';

const ACTIVE_GAME_META = {
  grid: { label: 'IPL Grid', icon: Grid3X3, iconClass: 'text-[#166534] dark:text-emerald-400' },
  bingo: { label: 'IPL Bingo', icon: LayoutGrid, iconClass: 'text-[#7C3AED] dark:text-violet-400' },
  tenable: { label: 'IPL Tenable', icon: ListOrdered, iconClass: 'text-[#B45309] dark:text-amber-400' },
  contexto: { label: 'IPL Contexto', icon: Target, iconClass: 'text-[#0284C7] dark:text-sky-400' },
  careerpath: { label: 'IPL Career Path', icon: Route, iconClass: 'text-[#E11D48] dark:text-rose-400' },
  missingxi: { label: 'IPL Missing XI', icon: UsersRound, iconClass: 'text-[#4338CA] dark:text-indigo-400' },
};

export default function Navbar({
  theme,
  onToggleTheme,
  onOpenHelp,
  onOpenPalette,
  activeGame,
  onSelectGame,
  onOpenSidebar,
}) {
  const isDark = theme === 'dark';
  const currentMeta = activeGame && activeGame !== 'hub' ? ACTIVE_GAME_META[activeGame] : null;

  return (
    <nav className="sticky top-[2px] z-40 w-full border-b border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 backdrop-blur-xl">
      <div className="w-full px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open games menu"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#D5CCB8] dark:border-[#222A38] bg-transparent hover:bg-[#E8E1D1]/70 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 transition active:scale-95 cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Mobile/tablet brand mark (desktop brand lives in sidebar header) */}
          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex lg:hidden items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition"
          >
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#166534] dark:bg-emerald-600 text-white shrink-0">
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
            <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
              IPL{' '}
              <span className="italic font-medium text-[#166534] dark:text-emerald-400">
                Games
              </span>
            </span>
          </button>

          {/* Desktop recessed segmented location bar */}
          {currentMeta ? (
            <div className="hidden lg:inline-flex items-center gap-2 rounded-lg border border-[#D5CCB8] dark:border-white/10 bg-[#E8E1D1]/85 dark:bg-white/[0.04] px-2.5 py-1 text-xs whitespace-nowrap">
              <button
                type="button"
                onClick={() => onSelectGame('hub')}
                className="font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              >
                Games
              </button>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              {(() => {
                const GameIcon = currentMeta.icon;
                return <GameIcon className={`h-3.5 w-3.5 ${currentMeta.iconClass}`} />;
              })()}
              <span className="font-bold text-slate-900 dark:text-white">{currentMeta.label}</span>
            </div>
          ) : (
            <div className="hidden lg:inline-flex items-center gap-2 rounded-lg border border-[#D5CCB8] dark:border-white/10 bg-[#E8E1D1]/85 dark:bg-white/[0.04] px-2.5 py-1 text-xs whitespace-nowrap">
              <Home className="h-3.5 w-3.5 text-[#166534] dark:text-emerald-400" />
              <span className="font-bold text-slate-900 dark:text-white">Game Hub</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Quick Switch (Cmd+K)"
              title="Quick Switch (⌘K)"
              className="hidden lg:inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D5CCB8] dark:border-[#222A38] bg-[#E8E1D1]/50 dark:bg-white/[0.04] hover:bg-[#E8E1D1] dark:hover:bg-white/10 px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 transition active:scale-95 cursor-pointer"
            >
              <span>Quick Switch</span>
              <kbd className="rounded border border-[#CFC5B1] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="How to Play"
            className="inline-flex h-9 sm:h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D5CCB8] dark:border-[#222A38] bg-transparent hover:bg-[#E8E1D1]/70 dark:hover:bg-white/5 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition active:scale-95 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">How to Play</span>
          </button>

          {/* Sliding Light / Dark Mode Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Dark mode (click for light)' : 'Light mode (click for dark)'}
            onClick={onToggleTheme}
            className="relative inline-flex h-9 sm:h-8 w-[60px] shrink-0 items-center rounded-full border border-[#D5CCB8] dark:border-[#222A38] bg-[#E8E1D1] dark:bg-[#0C0F14] p-1 transition-colors cursor-pointer"
          >
            <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-2">
              <Sun
                className={`h-3.5 w-3.5 transition-opacity ${
                  isDark ? 'text-slate-400 opacity-50' : 'text-amber-500 opacity-0'
                }`}
              />
              <Moon
                className={`h-3.5 w-3.5 transition-opacity ${
                  isDark ? 'text-sky-400 opacity-0' : 'text-slate-500 opacity-60'
                }`}
              />
            </span>
            <span
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#FBF8F1] dark:bg-[#1C2330] border border-black/5 dark:border-white/10 shadow-sm transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isDark ? 'translate-x-[26px]' : 'translate-x-0'
              }`}
            >
              {isDark ? (
                <Moon className="h-3.5 w-3.5 text-sky-400" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-500" />
              )}
            </span>
          </button>

          <a
            href="https://github.com/abhinav180104/ipl-tic-tac-toe"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Repository"
            title="View on GitHub"
            className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#D5CCB8] dark:border-[#222A38] bg-transparent hover:bg-[#E8E1D1]/70 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 transition"
          >
            <Github className="h-4 w-4" />
          </a>

          <a
            href="https://www.linkedin.com/in/kss-abhinav/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn Profile"
            title="LinkedIn"
            className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#D5CCB8] dark:border-[#222A38] bg-transparent hover:bg-[#E8E1D1]/70 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 transition"
          >
            <Linkedin className="h-4 w-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
