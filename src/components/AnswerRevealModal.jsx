import { useEffect } from 'react';
import { X } from 'lucide-react';
import CriterionBadge from './CriterionBadge.jsx';

export default function AnswerRevealModal({
  isOpen,
  rowCriterion,
  colCriterion,
  validPlayers,
  claimedPlayerId,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !rowCriterion || !colCriterion) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg glass-panel rounded-2xl border border-[#D6CEBC] dark:border-white/12 p-5 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <CriterionBadge criterion={rowCriterion} compact />
            <span className="font-display text-sm font-bold text-slate-400">×</span>
            <CriterionBadge criterion={colCriterion} compact />
            <span className="ml-1 rounded-md bg-slate-100 dark:bg-[#242933] px-2 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {validPlayers.length} valid
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#242933] hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            aria-label="Close reveal modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[#F0EFEA] dark:divide-[#242933]">
          {validPlayers.map((p) => {
            const isClaimed = p.id === claimedPlayerId;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between px-3 py-2.5 ${
                  isClaimed ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </span>
                    {isClaimed && (
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Picked
                      </span>
                    )}
                    {p.awards?.orangeCap?.length > 0 && (
                      <span className="rounded bg-orange-600/15 text-orange-700 dark:text-orange-400 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                        Orange Cap
                      </span>
                    )}
                    {p.awards?.purpleCap?.length > 0 && (
                      <span className="rounded bg-violet-600/15 text-violet-700 dark:text-violet-400 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                        Purple Cap
                      </span>
                    )}
                    {p.awards?.mvp?.length > 0 && (
                      <span className="rounded bg-amber-600/15 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                        MVP
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {p.country} • {p.teams?.join('/')} • {p.matches}M • {p.stats.runs}R • {p.stats.wickets}W
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums flex flex-wrap gap-x-2">
                    {p.stats.hundreds > 0 && <span>{p.stats.hundreds}×100</span>}
                    {p.stats.fifties > 0 && <span>{p.stats.fifties}×50</span>}
                    {p.stats.sixes > 0 && <span>{p.stats.sixes}×6</span>}
                    {p.firstSeason && <span>Debut: {p.firstSeason}</span>}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <div>{p.seasons} Ssns</div>
                  {p.stats.bestSeasonRuns > 0 && (
                    <div>
                      Best: {p.stats.bestSeasonRuns}R / {p.stats.bestSeasonWickets}W
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
