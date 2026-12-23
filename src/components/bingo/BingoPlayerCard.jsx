import { AlertCircle, SkipForward, Timer, User } from 'lucide-react';

export default function BingoPlayerCard({
  currentPlayer,
  remainingCount,
  totalDeck,
  wrongGuesses,
  skippedCount,
  timerEnabled,
  timeLeft,
  timerDuration,
  disabled,
  onSkip,
}) {
  const safeDuration = timerDuration || 15;
  const pct = Math.max(0, Math.min(100, (timeLeft / safeDuration) * 100));
  const isLowTime = timerEnabled && timeLeft <= 5;

  return (
    <div className="rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] shadow-sm overflow-hidden">
      {/* Top status strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-4 py-2.5 text-xs">
        <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          {remainingCount} / {totalDeck} left
        </span>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
            <AlertCircle className="h-3.5 w-3.5" />
            {wrongGuesses} wrong
          </span>
          {skippedCount > 0 && (
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              {skippedCount} skipped
            </span>
          )}
        </div>
      </div>

      {/* Main player name area — intentionally shows NAME ONLY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#166534]/25 dark:border-emerald-500/30 bg-[#166534]/10 dark:bg-emerald-500/15 text-[#166534] dark:text-emerald-300">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Place This Player
            </div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              {currentPlayer ? currentPlayer.name : 'Deck Complete'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSkip}
          disabled={disabled || !currentPlayer}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 transition hover:bg-slate-200/70 dark:hover:bg-[#1F252E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <SkipForward className="h-3.5 w-3.5" />
          Skip Player
        </button>
      </div>

      {/* Optional 15s countdown progress bar */}
      {timerEnabled && currentPlayer && (
        <div className="border-t border-[#D8D5CC]/60 dark:border-[#2A303A]/60 px-4 pb-3 pt-2 sm:px-5">
          <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 ${
                isLowTime
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Timer className="h-3 w-3" />
              Shot Clock
            </span>
            <span
              className={`tabular-nums ${
                isLowTime
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {timeLeft}s
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isLowTime
                  ? 'bg-rose-500'
                  : 'bg-[#166534] dark:bg-emerald-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
