import { HelpCircle, Sun, Moon, Github, Home, Linkedin } from 'lucide-react';

export default function Navbar({
  theme,
  onToggleTheme,
  onOpenHelp,
  activeGame,
  onSelectGame,
  showModesButton,
  onGoGridModes,
}) {
  return (
    <nav className="w-full border-b border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21]">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectGame('hub')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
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
              IPL Grid
            </span>
          </button>

          {activeGame !== 'hub' ? (
            <>
              <span className="hidden md:inline-block h-4 w-px bg-[#D8D5CC] dark:bg-[#2A303A]" />
              <div className="hidden md:inline-flex items-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-0.5">
                <button
                  type="button"
                  onClick={() => onSelectGame('grid')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    activeGame === 'grid'
                      ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  IPL Grid
                </button>
                <button
                  type="button"
                  onClick={() => onSelectGame('bingo')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    activeGame === 'bingo'
                      ? 'bg-[#7C3AED] dark:bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  IPL Bingo
                </button>
                <button
                  type="button"
                  onClick={() => onSelectGame('tenable')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    activeGame === 'tenable'
                      ? 'bg-[#B45309] dark:bg-amber-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  IPL Tenable
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="hidden sm:inline-block h-4 w-px bg-[#D8D5CC] dark:bg-[#2A303A]" />
              <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400">
                Cricket Trivia Games
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {activeGame === 'grid' && showModesButton && (
            <button
              type="button"
              onClick={onGoGridModes}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Modes</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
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

      {activeGame !== 'hub' && (
        <div className="md:hidden border-t border-[#D8D5CC] dark:border-[#2A303A] px-4 py-1.5 flex justify-center">
          <div className="inline-flex items-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-0.5">
            <button
              type="button"
              onClick={() => onSelectGame('grid')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                activeGame === 'grid'
                  ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              IPL Grid
            </button>
            <button
              type="button"
              onClick={() => onSelectGame('bingo')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                activeGame === 'bingo'
                  ? 'bg-[#7C3AED] dark:bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              IPL Bingo
            </button>
            <button
              type="button"
              onClick={() => onSelectGame('tenable')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                activeGame === 'tenable'
                  ? 'bg-[#B45309] dark:bg-amber-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              IPL Tenable
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
