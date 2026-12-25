import { HelpCircle, Sun, Moon, Github, Home, Linkedin, Menu } from 'lucide-react';

export default function Navbar({
  theme,
  onToggleTheme,
  onOpenHelp,
  activeGame,
  onSelectGame,
  onOpenSidebar,
  showModesButton,
  onGoGridModes,
}) {
  return (
    <nav className="w-full border-b border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21]">
      <div className="w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open games menu"
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] text-slate-700 dark:text-slate-200 transition cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-slate-900 dark:text-white shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="5.5" height="5.5" rx="1" />
              <rect x="9.25" y="2" width="5.5" height="5.5" rx="1" />
              <rect x="16.5" y="2" width="5.5" height="5.5" rx="1" />
              <rect x="2" y="9.25" width="5.5" height="5.5" rx="1" />
              <rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" opacity="0.35" />
              <rect x="16.5" y="9.25" width="5.5" height="5.5" rx="1" />
              <rect x="2" y="16.5" width="5.5" height="5.5" rx="1" />
              <rect x="9.25" y="16.5" width="5.5" height="5.5" rx="1" />
              <rect x="16.5" y="16.5" width="5.5" height="5.5" rx="1" />
            </svg>
            <span className="font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Games
            </span>
          </button>

          <span className="hidden sm:inline-block h-4 w-px bg-[#D8D5CC] dark:bg-[#2A303A] shrink-0" />
          <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Cricket Trivia Games
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeGame === 'grid' && showModesButton && (
            <button
              type="button"
              onClick={onGoGridModes}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Modes</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">How to Play</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com/abhinav180104/ipl-tic-tac-toe"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Repository"
            title="View on GitHub"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] text-slate-700 dark:text-slate-200 transition"
          >
            <Github className="h-4 w-4" />
          </a>

          <a
            href="https://www.linkedin.com/in/kss-abhinav/"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn Profile"
            title="LinkedIn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] text-slate-700 dark:text-slate-200 transition"
          >
            <Linkedin className="h-4 w-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
