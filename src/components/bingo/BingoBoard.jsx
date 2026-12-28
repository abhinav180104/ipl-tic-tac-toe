import { Check, Eye } from 'lucide-react';
import { TEAMS } from '../../data/teams.js';
import CriterionBadge from '../CriterionBadge.jsx';

const LIGHT_BG_TEAMS = new Set(['CSK']);

function ComboBadge({ tile }) {
  const parts = (tile.teamCodes && tile.teamCodes.length === 2
    ? tile.teamCodes
    : (tile.code || tile.shortLabel || '')
        .split('+')
        .map((part) => part.trim())
        .filter(Boolean));

  return (
    <div className="flex flex-col items-center justify-center gap-1 text-center select-none px-0.5">
      <div className="flex items-center justify-center gap-0.5 sm:gap-1">
        {parts.length === 2 ? (
          parts.map((code, i) => {
            const team = TEAMS[code];
            const bg = team?.primaryColor || (i === 0 ? '#166534' : '#334155');
            const isLight = LIGHT_BG_TEAMS.has(code);
            return (
              <div key={code} className="flex items-center gap-0.5 sm:gap-1">
                {i === 1 && (
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    +
                  </span>
                )}
                <span
                  className={`inline-flex h-7 sm:h-8 min-w-[30px] sm:min-w-[36px] items-center justify-center rounded-md px-1 font-display text-[11px] sm:text-xs font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
                    isLight ? 'text-slate-950' : 'text-white'
                  }`}
                  style={{ backgroundColor: bg }}
                >
                  {code}
                </span>
              </div>
            );
          })
        ) : (
          <span className="inline-flex h-8 items-center justify-center rounded-md bg-[#166534] dark:bg-emerald-700 px-2 font-display text-xs font-extrabold tracking-tight text-white border border-black/10 dark:border-white/10">
            {tile.code}
          </span>
        )}
      </div>
      <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 leading-tight line-clamp-1">
        Both Teams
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
    <div
      className="w-full rounded-2xl border-2 border-[#166534]/40 dark:border-emerald-800/60 bg-[#14532D] dark:bg-[#0D261A] p-1.5 sm:p-2 shadow-md"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 28px, transparent 28px, transparent 56px)',
      }}
    >
      <div className="overflow-hidden rounded-xl border border-[#14532D]/40 dark:border-emerald-900 bg-[#D8D5CC] dark:bg-[#242933]">
        <div className="grid grid-cols-4 gap-px">
          {tiles.map((tile, index) => {
            const claimEntry = claimed?.[index] ?? null;
            const isClaimed = Boolean(claimEntry);
            const isWinning = winningSet.has(index);
            const isShaking = shakingTile === index;
            const isJustClaimed = lastClaimedTile === index;
            const isClickable = revealMode || (isPlaying && !isClaimed);

            let bgClass =
              'bg-[#FBF8F1] dark:bg-[#171B21] hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E]';
            if (isWinning) {
              bgClass =
                'bg-emerald-50 dark:bg-emerald-950/75 ring-2 ring-inset ring-amber-400';
            } else if (isClaimed) {
              bgClass = 'bg-emerald-50/85 dark:bg-emerald-950/40';
            } else if (revealMode) {
              bgClass =
                'bg-[#FBF8F1] dark:bg-[#171B21] hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30';
            } else if (!isPlaying) {
              bgClass = 'bg-[#FAF9F6] dark:bg-[#151920]';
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
                className={`relative flex aspect-square min-w-0 flex-col items-center justify-center p-1.5 sm:p-2 text-center transition ${bgClass} ${
                  isShaking ? 'animate-shake bg-red-50 dark:bg-red-950/50 z-10' : ''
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

                {/* Claimed check stamp */}
                {isClaimed && !revealMode && (
                  <span
                    className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full ${
                      isWinning
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#166534] dark:bg-emerald-500 text-white'
                    } ${isJustClaimed ? 'animate-pop' : ''}`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}

                {/* Tile badge */}
                <div
                  className={`flex flex-col items-center justify-center w-full min-w-0 ${
                    isClaimed ? 'opacity-80 scale-95' : ''
                  } transition`}
                >
                  {tile.type === 'combo' ? (
                    <ComboBadge tile={tile} />
                  ) : (
                    <CriterionBadge criterion={tile} compact />
                  )}
                </div>

                {/* Claimed player nameplate */}
                {isClaimed && claimEntry?.player?.name && (
                  <div
                    className={`mt-1 w-full truncate rounded-md px-1 py-0.5 text-[10px] sm:text-[11px] font-bold leading-tight ${
                      isWinning
                        ? 'bg-amber-400/25 text-emerald-950 dark:text-amber-200'
                        : 'bg-[#166534]/12 dark:bg-emerald-500/20 text-[#14532D] dark:text-emerald-300'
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
    </div>
  );
}
