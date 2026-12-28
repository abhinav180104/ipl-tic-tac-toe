import { getTenableRungHint } from '../../utils/tenableEngine.js';

export default function TenableTower({
  answers,
  foundIds,
  statLabel,
  status,
  lastFoundId,
  puzzleCategory,
  wicketsLost = 0,
  teamCode = null,
}) {
  const foundSet = new Set(foundIds || []);
  const isFinished = status !== 'playing';

  return (
    <div
      className="w-full rounded-2xl border-2 border-[#166534]/40 dark:border-emerald-800/60 bg-[#14532D] dark:bg-[#0D261A] p-1.5 sm:p-2 shadow-md"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 28px, transparent 28px, transparent 56px)',
      }}
    >
      <div className="overflow-hidden rounded-xl border border-[#14532D]/40 dark:border-emerald-900 divide-y divide-[#D8D5CC] dark:divide-[#242933] bg-[#FAF9F5] dark:bg-[#171B21]">
        {answers.map(({ rank, player, value }) => {
          const isFound = foundSet.has(player.id);
          const isMissedReveal = isFinished && !isFound;
          const isJustFound = lastFoundId === player.id;
          const hint =
            !isFound && !isMissedReveal
              ? getTenableRungHint(player, puzzleCategory, wicketsLost, teamCode)
              : { showValue: false, clues: [] };

          return (
            <div
              key={player.id}
              className={`flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 sm:py-3 transition ${
                isFound
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/50'
                  : isMissedReveal
                  ? 'bg-red-50/70 dark:bg-red-950/30'
                  : 'bg-[#FAF9F5] dark:bg-[#171B21]'
              } ${isJustFound ? 'animate-pop' : ''}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-sm font-extrabold tabular-nums ${
                    isFound
                      ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                      : isMissedReveal
                      ? 'bg-[#B91C1C] dark:bg-red-700 text-white'
                      : 'bg-[#F6F5F0] dark:bg-[#0F1216] border border-[#D8D5CC] dark:border-[#2A303A] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {rank}
                </span>

                {isFound || isMissedReveal ? (
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold truncate ${
                        isFound
                          ? 'text-slate-900 dark:text-white'
                          : 'text-red-900 dark:text-red-200'
                      }`}
                    >
                      {player.name}
                    </div>
                  </div>
                ) : hint.clues.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {hint.clues.map((clue) => (
                      <span
                        key={clue}
                        className="rounded-md border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
                      >
                        {clue}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="h-3 w-28 sm:w-40 rounded-full bg-slate-200/80 dark:bg-slate-700/70" />
                )}
              </div>

              {isFound || isMissedReveal ? (
                <span
                  className={`shrink-0 font-display text-base sm:text-lg font-extrabold tabular-nums ${
                    isFound
                      ? 'text-[#166534] dark:text-emerald-300'
                      : 'text-[#B91C1C] dark:text-red-300'
                  }`}
                >
                  {value.toLocaleString()} {statLabel}
                </span>
              ) : hint.showValue ? (
                <span className="shrink-0 font-display text-sm sm:text-base font-bold tabular-nums text-amber-700/90 dark:text-amber-300/80">
                  {value.toLocaleString()} {statLabel}
                </span>
              ) : (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  —
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
