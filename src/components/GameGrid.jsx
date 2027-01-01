import { Eye, Plus } from 'lucide-react';
import CriterionBadge from './CriterionBadge.jsx';

export default function GameGrid({
  rowCriteria,
  colCriteria,
  cells,
  winLine,
  gameOver,
  revealMode,
  shakingCell,
  disabled,
  onCellClick,
}) {
  const winSet = new Set(winLine || []);

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-px rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/12 bg-[#DED6C4] dark:bg-white/10 overflow-hidden shadow-md">
        {/* Top-left corner */}
        <div className="flex items-center justify-center bg-[#EFE9DC] dark:bg-[#0B111E] p-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 text-center leading-snug">
            IPL
            <br />
            GRID
          </span>
        </div>

        {/* Column Headers */}
        {colCriteria.map((col) => (
          <div
            key={col.id}
            className="flex items-center justify-center bg-[#FBF8F1] dark:bg-[#101726] p-1.5 sm:p-3.5"
          >
            <CriterionBadge criterion={col} />
          </div>
        ))}

        {/* 3 Rows */}
        {rowCriteria.map((row, rIdx) => (
          <div key={row.id} className="contents">
            {/* Row Header */}
            <div className="flex items-center justify-center bg-[#FBF8F1] dark:bg-[#101726] p-1.5 sm:p-3.5">
              <CriterionBadge criterion={row} />
            </div>

            {/* 3 Cells in this Row */}
            {colCriteria.map((col, cIdx) => {
              const idx = rIdx * 3 + cIdx;
              const cell = cells[idx];
              const isWinning = winSet.has(idx);
              const isShaking = shakingCell === idx;
              const canClick = revealMode || (!gameOver && !disabled && !cell);

              return (
                <button
                  key={`${row.id}-${col.id}`}
                  type="button"
                  disabled={!canClick}
                  onClick={() => onCellClick(idx)}
                  className={`group relative flex flex-col items-center justify-center p-1.5 sm:p-2.5 min-h-[76px] sm:min-h-[106px] transition-colors ${
                    isWinning
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-inset ring-emerald-500'
                      : cell
                      ? 'bg-[#FBF8F1] dark:bg-[#101726]'
                      : canClick
                      ? 'bg-[#FBF8F1] dark:bg-[#101726] hover:bg-[#F3EDE0] dark:hover:bg-[#162033] cursor-pointer'
                      : 'bg-[#F8F4EA] dark:bg-[#0D1320] cursor-default'
                  } ${isShaking ? 'animate-shake bg-red-50 dark:bg-red-950/40' : ''} ${
                    revealMode ? 'cursor-pointer hover:bg-[#F3EDE0] dark:hover:bg-[#162033]' : ''
                  }`}
                >
                  {cell ? (
                    <div className="flex flex-col items-center justify-center gap-1.5 animate-pop text-center">
                      <span
                        className={`inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg font-mono text-sm sm:text-base font-bold leading-none ${
                          cell.owner === 'X'
                            ? 'bg-blue-600/12 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400'
                            : 'bg-red-600/12 dark:bg-red-500/20 text-red-600 dark:text-red-400'
                        }`}
                      >
                        {cell.owner}
                      </span>
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight line-clamp-2">
                        {cell.player.name}
                      </span>
                    </div>
                  ) : (
                    canClick &&
                    !revealMode && (
                      <Plus className="h-5 w-5 text-slate-300 dark:text-slate-600 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:scale-110 transition-all duration-200" />
                    )
                  )}

                  {revealMode && (
                    <span className="absolute top-1.5 right-1.5 rounded bg-slate-100 dark:bg-[#242933] p-1 text-slate-600 dark:text-slate-300">
                      <Eye className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
