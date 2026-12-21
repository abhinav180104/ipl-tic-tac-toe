import { RefreshCw, Timer, Sun, Moon } from 'lucide-react';

export default function HeaderControls({
  theme,
  onToggleTheme,
  mode,
  onModeChange,
  difficulty,
  onDifficultyChange,
  preset,
  onPresetChange,
  soloMaxGuesses,
  onSoloMaxGuessesChange,
  timerEnabled,
  onToggleTimer,
  onNewBoard,
}) {
  return (
    <header className="w-full max-w-2xl mx-auto space-y-3">
      {/* Masthead */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white leading-none">
            IPL Grid
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Name a cricketer matching both row &amp; column criteria.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E232B] transition cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition cursor-pointer ${
              timerEnabled
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                : 'border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E232B]'
            }`}
            title="Toggle 30-second turn timer"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>30s</span>
          </button>

          <button
            type="button"
            onClick={onNewBoard}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-3 text-xs font-bold text-white dark:text-slate-950 transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>New Board</span>
          </button>
        </div>
      </div>

      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] p-1.5">
        <div className="flex items-center gap-1">
          {[
            { id: 'cpu', label: 'vs. CPU' },
            { id: '2p', label: '2P Pass & Play' },
            { id: 'solo', label: 'Solo Grid' },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onModeChange(id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'cpu' && (
            <div className="flex items-center gap-0.5 rounded-lg border border-[#E5E3DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-0.5">
              {['easy', 'medium', 'hard'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onDifficultyChange(lvl)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-white dark:bg-[#1E232B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          {mode === 'solo' && (
            <div className="flex items-center gap-0.5 rounded-lg border border-[#E5E3DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-0.5">
              {[9, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onSoloMaxGuessesChange(n)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    soloMaxGuesses === n
                      ? 'bg-white dark:bg-[#1E232B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {n} Guesses
                </button>
              ))}
            </div>
          )}

          <select
            value={preset}
            onChange={(e) => onPresetChange(e.target.value)}
            aria-label="Board Mix Preset"
            className="rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="mixed">Mixed (Teams + Countries + Stats)</option>
            <option value="all-teams">All Teams (Active + Classic)</option>
            <option value="active-teams">Active Teams Only</option>
          </select>
        </div>
      </div>
    </header>
  );
}
