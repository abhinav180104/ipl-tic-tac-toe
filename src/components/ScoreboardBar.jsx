import { SkipForward, Loader2 } from 'lucide-react';

export default function ScoreboardBar({
  mode,
  onlineRole,
  scores,
  currentTurn,
  cpuThinking,
  gameOver,
  timerEnabled,
  timeLeft,
  soloCellsFilled,
  soloGuessesLeft,
  onSkipTurn,
}) {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-2">
      {/* Scoreboard Strip */}
      {mode !== 'solo' ? (
        <div className="grid grid-cols-3 divide-x divide-[#D8D5CC] dark:divide-[#2A303A] rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] overflow-hidden">
          <div
            className={`px-3 py-2 text-center border-t-2 transition-colors ${
              !gameOver && currentTurn === 'X'
                ? 'border-t-blue-600 dark:border-t-blue-400 bg-blue-50/50 dark:bg-blue-950/20'
                : 'border-t-transparent'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Player X
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-tight">
              {scores.X}
            </div>
          </div>

          <div className="px-3 py-2 text-center border-t-2 border-t-transparent">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Draws
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-700 dark:text-slate-300 tabular-nums leading-tight">
              {scores.draws}
            </div>
          </div>

          <div
            className={`px-3 py-2 text-center border-t-2 transition-colors ${
              !gameOver && currentTurn === 'O'
                ? 'border-t-red-600 dark:border-t-red-400 bg-red-50/50 dark:bg-red-950/20'
                : 'border-t-transparent'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
              {mode === 'cpu' ? 'CPU (O)' : 'Player O'}
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-tight">
              {scores.O}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 divide-x divide-[#D8D5CC] dark:divide-[#2A303A] rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] overflow-hidden">
          <div className="px-4 py-2 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Cells Filled
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-tight">
              {soloCellsFilled} / 9
            </div>
          </div>
          <div className="px-4 py-2 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Guesses Left
            </div>
            <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-tight">
              {soloGuessesLeft}
            </div>
          </div>
        </div>
      )}

      {/* Turn Status Row */}
      {!gameOver && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] px-3.5 py-2">
          <div className="flex items-center gap-2">
            {cpuThinking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-red-600 dark:text-red-400" />
                <span className="text-xs sm:text-sm font-semibold text-red-600 dark:text-red-400">
                  CPU is thinking…
                </span>
              </>
            ) : (
              <>
                <span
                  className={`h-2 w-2 rounded-full ${
                    currentTurn === 'X'
                      ? 'bg-blue-600 dark:bg-blue-400'
                      : 'bg-red-600 dark:bg-red-400'
                  }`}
                />
                <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {mode === 'solo'
                    ? 'Select any empty square'
                    : mode === 'online'
                    ? currentTurn === onlineRole
                      ? `Your Turn (${onlineRole})`
                      : `Opponent's Turn (${currentTurn})`
                    : currentTurn === 'X'
                    ? 'Player X’s Turn'
                    : 'Player O’s Turn'}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {timerEnabled && !cpuThinking && (
              <span
                className={`font-display text-base font-bold tabular-nums ${
                  timeLeft <= 8
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {timeLeft}s
              </span>
            )}
            {!cpuThinking && mode !== 'solo' && (mode !== 'online' || currentTurn === onlineRole) && (
              <button
                type="button"
                onClick={onSkipTurn}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>Skip Turn</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
