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
    <div className="w-full max-w-2xl mx-auto">
      <div className="grid grid-cols-4 gap-px rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#D8D5CC] dark:bg-[#2A303A] overflow-hidden shadow-sm">
        {/* Top-left corner */}
        <div className="flex items-center justify-center bg-[#F6F5F0] dark:bg-[#12161B] p-2">
          <span className="font-display text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 text-center leading-tight">
            IPL
            <br />
            GRID
          </span>
        </div>

        {/* Column Headers */}
        {colCriteria.map((col) => (
          <div
            key={col.id}
            className="flex items-center justify-center bg-[#FAF9F5] dark:bg-[#171B21] p-2.5 sm:p-3.5"
          >
            <CriterionBadge criterion={col} />
          </div>
        ))}

        {/* 3 Rows */}
        {rowCriteria.map((row, rIdx) => (
          <div key={row.id} className="contents">
            {/* Row Header */}
            <div className="flex items-center justify-center bg-[#FAF9F5] dark:bg-[#171B21] p-2.5 sm:p-3.5">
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
                  className={`group relative flex flex-col items-center justify-center p-2 sm:p-3 min-h-[92px] sm:min-h-[116px] transition-colors ${
                    isWinning
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-inset ring-emerald-500'
                      : cell
                      ? 'bg-[#FAF9F5] dark:bg-[#171B21]'
                      : canClick
                      ? 'bg-[#FAF9F5] dark:bg-[#171B21] hover:bg-slate-50 dark:hover:bg-[#1E232B] cursor-pointer'
                      : 'bg-[#FAF9F6] dark:bg-[#13171C] cursor-default'
                  } ${isShaking ? 'animate-shake bg-red-50 dark:bg-red-950/40' : ''} ${
                    revealMode ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-[#1E232B]' : ''
                  }`}
                >
                  {cell ? (
                    <div className="flex flex-col items-center justify-center gap-1 animate-pop text-center">
                      <span
                        className={`font-display text-xl sm:text-2xl font-extrabold leading-none ${
                          cell.owner === 'X'
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-red-600 dark:text-red-400'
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
                      <Plus className="h-5 w-5 text-slate-300 dark:text-slate-600 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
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
