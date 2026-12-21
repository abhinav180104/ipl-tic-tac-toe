import { useState, useRef, useEffect } from 'react';
import { RefreshCw, SlidersHorizontal, ChevronDown } from 'lucide-react';

const PRESET_SHORT = {
  mixed: 'Mixed',
  'all-teams': 'All Teams',
  'active-teams': 'Active Teams',
};

export default function HeaderControls({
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [settingsOpen]);

  const summaryParts = [];
  if (mode === 'cpu') {
    summaryParts.push(difficulty.charAt(0).toUpperCase() + difficulty.slice(1));
  } else if (mode === 'solo') {
    summaryParts.push(`${soloMaxGuesses} Guesses`);
  }
  summaryParts.push(PRESET_SHORT[preset] || 'Mixed');

  return (
    <header className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2">
      {/* Compact Mode Switcher */}
      <div className="relative">
        <select
          value={mode}
          onChange={(e) => onModeChange(e.target.value)}
          aria-label="Game Mode"
          className="appearance-none h-9 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] pl-3 pr-8 text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 cursor-pointer"
        >
          <option value="cpu">vs. CPU</option>
          <option value="online">Online 2P</option>
          <option value="2p">2P Pass &amp; Play</option>
          <option value="solo">Solo Grid</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
      </div>

      {/* Settings Popover + New Board */}
      <div className="flex items-center gap-1.5">
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] hover:bg-slate-50 dark:hover:bg-[#1E232B] px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>{summaryParts.join(' · ')}</span>
            {timerEnabled && (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="30s timer active" />
            )}
          </button>

          {settingsOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] p-4 shadow-xl space-y-4 z-30">
              {mode === 'cpu' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    CPU Difficulty
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#E5E3DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-1">
                    {['easy', 'medium', 'hard'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onDifficultyChange(lvl)}
                        className={`rounded-md py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                          difficulty === lvl
                            ? 'bg-white dark:bg-[#1E232B] text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'solo' && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Max Guesses
                  </div>
                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#E5E3DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] p-1">
                    {[9, 12].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onSoloMaxGuessesChange(n)}
                        className={`rounded-md py-1.5 text-xs font-semibold transition cursor-pointer ${
                          soloMaxGuesses === n
                            ? 'bg-white dark:bg-[#1E232B] text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {n} Guesses
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Board Mix
                </div>
                <div className="space-y-1">
                  {[
                    { id: 'mixed', label: 'Mixed (Teams + Countries + Stats)' },
                    { id: 'all-teams', label: 'All Teams (Active + Classic)' },
                    { id: 'active-teams', label: 'Active Teams Only' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onPresetChange(opt.id);
                        setSettingsOpen(false);
                      }}
                      className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        preset === opt.id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E232B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5E3DC] dark:border-[#2A303A] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  30s Turn Timer
                </span>
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition cursor-pointer ${
                    timerEnabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  aria-label="Toggle 30s Turn Timer"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                      timerEnabled ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNewBoard}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 px-3 text-xs font-bold text-white dark:text-slate-950 transition cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>New Board</span>
        </button>
      </div>
    </header>
  );
}
