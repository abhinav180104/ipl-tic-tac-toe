import {
  ArrowLeft,
  Grid3x3,
  Layers,
  Play,
  Timer,
  TimerOff,
  Trophy,
} from 'lucide-react';

const PRESET_OPTIONS = [
  {
    id: 'mixed',
    label: 'Mixed',
    description: 'Teams, countries, stats & awards',
  },
  {
    id: 'all-teams',
    label: 'All Teams',
    description: 'All 15 IPL franchises + 1 combo',
  },
  {
    id: 'active-teams',
    label: 'Active Teams Only',
    description: '10 current teams + 6 dual combos',
  },
];

const WIN_MODE_OPTIONS = [
  {
    id: 'line',
    label: 'Line Bingo',
    description: 'Any 4 in a row, column, or diagonal',
  },
  {
    id: 'full-house',
    label: 'Full House',
    description: 'Claim all 16 tiles on the board',
  },
];

export default function BingoSetup({
  preset,
  onPresetChange,
  winMode,
  onWinModeChange,
  timerEnabled,
  onToggleTimer,
  stats,
  onStart,
  onBackToHub,
}) {
  const safeStats = {
    wins: stats?.wins ?? 0,
    losses: stats?.losses ?? 0,
    streak: stats?.streak ?? 0,
    bestRemaining: stats?.bestRemaining ?? null,
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-3 sm:px-4 py-6 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#F6F5F0] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Games
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#166534]/25 dark:border-emerald-500/30 bg-[#166534]/10 dark:bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#166534] dark:text-emerald-300">
          <Grid3x3 className="h-3.5 w-3.5" />
          4×4 IPL Bingo
        </span>
      </div>

      <div className="rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] shadow-sm overflow-hidden">
        {/* Header */}
        <div className="border-b border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-5 py-5 sm:px-6">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            IPL BINGO
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            One cricketer at a time from a 40-player deck. Match them to a square
            before the deck runs dry.
          </p>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Preset picker */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Layers className="h-3.5 w-3.5" />
              Board Preset
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PRESET_OPTIONS.map((option) => {
                const active = preset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onPresetChange(option.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#166534] dark:border-emerald-500 bg-[#166534]/8 dark:bg-emerald-500/10 ring-1 ring-[#166534]/30 dark:ring-emerald-500/30'
                        : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0]/60 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div
                      className={`text-sm font-bold ${
                        active
                          ? 'text-[#166534] dark:text-emerald-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {option.label}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {option.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Win mode toggle */}
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Trophy className="h-3.5 w-3.5" />
              Win Mode
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {WIN_MODE_OPTIONS.map((option) => {
                const active = winMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onWinModeChange(option.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#166534] dark:border-emerald-500 bg-[#166534]/8 dark:bg-emerald-500/10 ring-1 ring-[#166534]/30 dark:ring-emerald-500/30'
                        : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0]/60 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div
                      className={`text-sm font-bold ${
                        active
                          ? 'text-[#166534] dark:text-emerald-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {option.label}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {option.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 15s Timer toggle */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0]/60 dark:bg-[#0F1216]/60 px-4 py-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  timerEnabled
                    ? 'border-[#166534]/30 dark:border-emerald-500/40 bg-[#166534]/10 dark:bg-emerald-500/15 text-[#166534] dark:text-emerald-300'
                    : 'border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] text-slate-500 dark:text-slate-400'
                }`}
              >
                {timerEnabled ? (
                  <Timer className="h-4 w-4" />
                ) : (
                  <TimerOff className="h-4 w-4" />
                )}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  15s Shot Clock
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Auto-skips the current player when time hits 0
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={timerEnabled}
              onClick={onToggleTimer}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer ${
                timerEnabled
                  ? 'bg-[#166534] dark:bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  timerEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Saved stats preview */}
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Bingo Record
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Wins', value: safeStats.wins },
                { label: 'Losses', value: safeStats.losses },
                { label: 'Streak', value: safeStats.streak },
                {
                  label: 'Best Left',
                  value:
                    safeStats.bestRemaining === null
                      ? '—'
                      : safeStats.bestRemaining,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0]/70 dark:bg-[#0F1216]/70 px-2 py-2.5 text-center"
                >
                  <div className="font-display text-2xl font-extrabold leading-none text-slate-900 dark:text-white">
                    {item.value}
                  </div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Start button */}
          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#166534] dark:bg-emerald-600 px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#14532D] dark:hover:bg-emerald-500 active:scale-[0.99] cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Bingo
          </button>
        </div>
      </div>
    </div>
  );
}
