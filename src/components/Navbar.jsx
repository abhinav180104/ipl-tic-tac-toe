import { HelpCircle, Sun, Moon, Github, Linkedin, Menu } from 'lucide-react';

const ACTIVE_GAME_META = {
  grid: { label: 'IPL Grid', dot: 'bg-emerald-400 shadow-[0_0_8px_#34D399]' },
  bingo: { label: 'IPL Bingo', dot: 'bg-violet-400 shadow-[0_0_8px_#A78BFA]' },
  tenable: { label: 'IPL Tenable', dot: 'bg-amber-400 shadow-[0_0_8px_#FBBF24]' },
  contexto: { label: 'IPL Contexto', dot: 'bg-sky-400 shadow-[0_0_8px_#38BDF8]' },
  careerpath: { label: 'IPL Career Path', dot: 'bg-rose-400 shadow-[0_0_8px_#FB7185]' },
};

export default function Navbar({
  theme,
  onToggleTheme,
  onOpenHelp,
  activeGame,
  onSelectGame,
  onOpenSidebar,
}) {
  const isDark = theme === 'dark';
  const currentMeta = activeGame && activeGame !== 'hub' ? ACTIVE_GAME_META[activeGame] : null;

  return (
    <nav className="sticky top-[2px] z-40 w-full border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#090E18]/80 backdrop-blur-xl">
      <div className="w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open games menu"
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Mobile/tablet brand mark (desktop brand lives in sidebar header) */}
          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex lg:hidden items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition"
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
          </button>

          {/* Desktop breadcrumb pill */}
          <span className="hidden lg:inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/5 px-3 py-1 text-xs font-bold text-slate-700 dark:text-slate-100 whitespace-nowrap">
            {currentMeta ? (
              <>
                <span className={`h-2 w-2 rounded-full ${currentMeta.dot}`} />
                <span>{currentMeta.label}</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
                <span>Game Hub</span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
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
            className="relative inline-flex h-8 w-[60px] shrink-0 items-center rounded-full border border-slate-200/90 dark:border-white/15 bg-slate-100/90 dark:bg-[#05080F] p-1 transition-colors cursor-pointer"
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
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-[#192335] border border-black/5 dark:border-white/15 transform transition-all duration-200 ${
                isDark
                  ? 'translate-x-[26px] shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                  : 'translate-x-0 shadow-[0_0_10px_rgba(245,158,11,0.35)]'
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition"
          >
            <Github className="h-4 w-4" />
          </a>

          <a
            href="https://www.linkedin.com/in/kss-abhinav/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn Profile"
            title="LinkedIn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition"
          >
            <Linkedin className="h-4 w-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
