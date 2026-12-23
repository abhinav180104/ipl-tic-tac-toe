import { Check, Eye } from 'lucide-react';
import CriterionBadge from '../CriterionBadge.jsx';

function ComboBadge({ tile }) {
  const parts = (tile.code || tile.shortLabel || '')
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col items-center justify-center gap-1 text-center select-none px-1">
      <div className="flex items-center justify-center gap-0.5 sm:gap-1">
        {parts.length === 2 ? (
          <>
            <span className="inline-flex h-7 sm:h-8 min-w-[30px] sm:min-w-[36px] items-center justify-center rounded-md bg-[#166534] dark:bg-emerald-700 px-1 font-display text-[11px] sm:text-xs font-extrabold tracking-tight text-white border border-black/10 dark:border-white/10">
              {parts[0]}
            </span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
              +
            </span>
            <span className="inline-flex h-7 sm:h-8 min-w-[30px] sm:min-w-[36px] items-center justify-center rounded-md bg-slate-800 dark:bg-slate-700 px-1 font-display text-[11px] sm:text-xs font-extrabold tracking-tight text-white border border-black/10 dark:border-white/10">
              {parts[1]}
            </span>
          </>
        ) : (
          <span className="inline-flex h-8 items-center justify-center rounded-md bg-[#166534] dark:bg-emerald-700 px-2 font-display text-xs font-extrabold tracking-tight text-white border border-black/10 dark:border-white/10">
            {tile.code}
          </span>
        )}
      </div>
      <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 leading-tight line-clamp-1">
        {tile.shortLabel || tile.code}
      </span>
    </div>
  );
}

export default function BingoBoard({
  tiles,
  claimed,
  winningLine,
  status,
  revealMode,
  shakingTile,
  lastClaimedTile,
  onTileClick,
}) {
  const winningSet = new Set(winningLine || []);
  const isPlaying = status === 'playing';

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#D8D5CC] dark:bg-[#2A303A] shadow-sm">
      <div className="grid grid-cols-4 gap-px">
        {tiles.map((tile, index) => {
          const claimEntry = claimed?.[index] ?? null;
          const isClaimed = Boolean(claimEntry);
          const isWinning = winningSet.has(index);
          const isShaking = shakingTile === index;
          const isJustClaimed = lastClaimedTile === index;
          const isClickable = revealMode || (isPlaying && !isClaimed);

          let bgClass =
            'bg-white dark:bg-[#171B21] hover:bg-[#F6F5F0] dark:hover:bg-[#1F252E]';
          if (isWinning) {
            bgClass =
              'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-inset ring-emerald-500 dark:ring-emerald-400';
          } else if (isClaimed) {
            bgClass = 'bg-[#166534]/8 dark:bg-emerald-500/12';
          } else if (revealMode) {
            bgClass =
              'bg-white dark:bg-[#171B21] hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30';
          }

          return (
            <button
              key={tile.id || index}
              type="button"
              onClick={() => isClickable && onTileClick(index)}
              disabled={!isClickable}
              aria-label={
                isClaimed
                  ? `${tile.label || tile.code} claimed by ${claimEntry.player?.name}`
                  : revealMode
                  ? `Reveal matching players for ${tile.label || tile.code}`
                  : tile.label || tile.code
              }
              className={`relative flex aspect-square min-w-0 flex-col items-center justify-center p-1.5 sm:p-2.5 text-center transition ${bgClass} ${
                isShaking ? 'animate-shake z-10' : ''
              } ${
                isClickable
                  ? 'cursor-pointer active:scale-[0.98]'
                  : 'cursor-default'
              }`}
            >
              {/* Reveal eye icon in post-game reveal mode */}
              {revealMode && (
                <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/10 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  <Eye className="h-3 w-3" />
                </span>
              )}

              {/* Claimed check accent */}
              {isClaimed && !revealMode && (
                <span
                  className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full ${
                    isWinning
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#166534] dark:bg-emerald-500 text-white'
                  } ${isJustClaimed ? 'animate-pop' : ''}`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}

              {/* Tile badge */}
              <div
                className={`flex flex-col items-center justify-center w-full min-w-0 ${
                  isClaimed ? 'opacity-85' : ''
                }`}
              >
                {tile.type === 'combo' ? (
                  <ComboBadge tile={tile} />
                ) : (
                  <CriterionBadge criterion={tile} compact />
                )}
              </div>

              {/* Claimed player name */}
              {isClaimed && claimEntry?.player?.name && (
                <div
                  className={`mt-1 w-full truncate rounded-md px-1 py-0.5 text-[10px] sm:text-[11px] font-bold leading-tight ${
                    isWinning
                      ? 'bg-emerald-600/15 dark:bg-emerald-500/25 text-emerald-900 dark:text-emerald-200'
                      : 'bg-[#166534]/12 dark:bg-emerald-500/20 text-[#166534] dark:text-emerald-300'
                  } ${isJustClaimed ? 'animate-pop' : ''}`}
                  title={claimEntry.player.name}
                >
                  {claimEntry.player.name}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
