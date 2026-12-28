import { AlertCircle, SkipForward, Timer } from 'lucide-react';

function CricketBallIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#DC2626" />
      <path
        d="M6.5 4.8C10.5 8.8 10.5 15.2 6.5 19.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeDasharray="2 1.8"
      />
      <path
        d="M17.5 4.8C13.5 8.8 13.5 15.2 17.5 19.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeDasharray="2 1.8"
      />
    </svg>
  );
}

export default function BingoPlayerCard({
  currentPlayer,
  remainingCount,
  totalDeck,
  wrongGuesses,
  skippedCount,
  burnedCards = 0,
  burnedFlash = false,
  timerEnabled,
  timeLeft,
  timerDuration,
  disabled,
  onSkip,
}) {
  const safeDuration = timerDuration || 15;
  const pct = Math.max(0, Math.min(100, (timeLeft / safeDuration) * 100));
  const isLowTime = timerEnabled && timeLeft <= 5;
  const isMidTime = timerEnabled && timeLeft > 5 && timeLeft <= 8;
  const cardNumber = Math.min(totalDeck, totalDeck - remainingCount + 1);

  return (
    <div className="rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] shadow-sm overflow-hidden">
      {/* Broadcast Top Ticker Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-2 text-xs text-white"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 22px, transparent 22px, transparent 44px)',
        }}
      >
        <div className="flex items-center gap-2">
          <CricketBallIcon className="h-4 w-4 shrink-0" />
          <span className="font-display text-sm font-bold uppercase tracking-wider">
            Card {cardNumber} / {totalDeck}
          </span>
          <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100 tabular-nums">
            {remainingCount} left
          </span>
          {burnedFlash && (
            <span className="animate-pop rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              -2 Cards
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded bg-black/25 px-2 py-0.5 text-red-200 tabular-nums">
            <AlertCircle className="h-3 w-3" />
            {wrongGuesses} Wrong
          </span>
          {burnedCards > 0 && (
            <span className="rounded bg-red-600/40 px-2 py-0.5 text-red-100 tabular-nums">
              {burnedCards} Burned
            </span>
          )}
          {skippedCount > 0 && (
            <span className="rounded bg-black/20 px-2 py-0.5 text-emerald-100/90 tabular-nums">
              {skippedCount} Skipped
            </span>
          )}
        </div>
      </div>

      {/* Main batter nameplate — intentionally shows NAME ONLY */}
      <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-stretch justify-between gap-3 px-4 py-3.5 sm:px-5 border-l-4 border-l-[#C4A26F]">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#92400E] dark:text-amber-400">
            At the Crease
          </div>
          <div className="mt-0.5 font-display text-3xl sm:text-4xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {currentPlayer ? currentPlayer.name : 'Innings Complete'}
          </div>
        </div>

        <div className="flex flex-col items-stretch sm:items-end lg:items-stretch gap-1 shrink-0">
          <button
            type="button"
            onClick={onSkip}
            disabled={disabled || !currentPlayer}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 transition hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-200/60 dark:hover:bg-[#1F252E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip Player
          </button>
          <span className="text-center sm:text-right lg:text-center text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            Skip: -1 · Wrong: -2 cards
          </span>
        </div>
      </div>

      {/* Optional 15s shot clock bar */}
      {timerEnabled && currentPlayer && (
        <div className="border-t border-[#E5E3DC] dark:border-[#242933] px-4 pb-3 pt-2 sm:px-5 bg-[#FAF9F6] dark:bg-[#13171C]">
          <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 uppercase tracking-wider ${
                isLowTime
                  ? 'text-red-600 dark:text-red-400'
                  : isMidTime
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Timer className="h-3 w-3" />
              Shot Clock
            </span>
            <span
              className={`font-display text-base leading-none tabular-nums ${
                isLowTime
                  ? 'text-red-600 dark:text-red-400'
                  : isMidTime
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {timeLeft}s
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isLowTime
                  ? 'bg-red-600'
                  : isMidTime
                  ? 'bg-amber-500'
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
