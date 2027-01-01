import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Share2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { buildBingoShareText, copyTextToClipboard } from '../../utils/shareUtils.js';

function getAwardBadges(player) {
  const awards = [];
  if (player.awards?.orangeCap?.length > 0) {
    awards.push({ label: 'Orange Cap', color: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30' });
  }
  if (player.awards?.purpleCap?.length > 0) {
    awards.push({ label: 'Purple Cap', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' });
  }
  if (player.awards?.mvp?.length > 0) {
    awards.push({ label: 'MVP', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' });
  }
  return awards;
}

export default function BingoSummary({
  bingoState,
  status,
  difficulty = 'medium',
  remainingCount,
  wrongGuesses,
  skippedCount,
  stats,
  revealMode,
  onToggleReveal,
  onNewBoard,
  onBackToHub,
  revealTile,
  revealPlayers,
  claimedPlayerId,
  onCloseReveal,
}) {
  const [copied, setCopied] = useState(false);
  const isWon = status === 'won';
  const difficultyLabel =
    difficulty === 'easy' ? 'Easy' : difficulty === 'hard' ? 'Hard' : 'Medium';
  const safeStats = {
    wins: stats?.wins ?? 0,
    losses: stats?.losses ?? 0,
    streak: stats?.streak ?? 0,
    bestRemaining: stats?.bestRemaining ?? null,
  };

  return (
    <>
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-sm overflow-hidden">
        {/* Post-Match Presentation Banner */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 text-white border-b-2 ${
            isWon
              ? 'bg-[#14532D] dark:bg-[#0F2E1E] border-[#F59E0B]'
              : 'bg-[#991B1B] dark:bg-[#4C1212] border-[#DC2626]'
          }`}
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isWon
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/15 text-white'
              }`}
            >
              {isWon ? (
                <Trophy className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-none tracking-tight text-white">
                {isWon ? 'Full House!' : 'All Out — Deck Empty'}
              </h2>
              <p className="mt-1 text-xs text-white/85">
                {isWon
                  ? `Won with ${remainingCount} card${remainingCount === 1 ? '' : 's'} left · ${wrongGuesses} wrong · ${skippedCount} skipped`
                  : `Ran out of players · ${wrongGuesses} wrong · ${skippedCount} skipped`}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Scoreboard Stats */}
          <div className="overflow-hidden rounded-xl border border-[#D5CCB8] dark:border-[#2A303A]">
            <div className="bg-[#EFE9DC] dark:bg-[#0F1216] border-b border-[#D5CCB8] dark:border-[#2A303A] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {difficultyLabel} Record
            </div>
            <div className="grid grid-cols-4 divide-x divide-[#D8D5CC] dark:divide-[#2A303A] bg-[#EFE9DC]/70 dark:bg-[#0F1216]/70">
            {[
              { label: 'Wins', value: safeStats.wins, color: 'text-[#166534] dark:text-emerald-400' },
              { label: 'Losses', value: safeStats.losses, color: 'text-[#B91C1C] dark:text-red-400' },
              { label: 'Streak', value: safeStats.streak, color: 'text-[#B45309] dark:text-amber-400' },
              {
                label: 'Best Left',
                value: safeStats.bestRemaining === null ? '—' : safeStats.bestRemaining,
                color: 'text-slate-900 dark:text-white',
              },
            ].map((item) => (
              <div key={item.label} className="px-2 py-2.5 text-center">
                <div className={`font-display text-2xl font-extrabold leading-none tabular-nums ${item.color}`}>
                  {item.value}
                </div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.label}
                </div>
              </div>
            ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={onToggleReveal}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                revealMode
                  ? 'border-[#166534] dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-[#14532D] dark:text-emerald-300'
                  : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] text-slate-800 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#1F252E]'
              }`}
            >
              {revealMode ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide Reveal Mode
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal Matching Players
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNewBoard}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#166534] dark:bg-emerald-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#14532D] dark:hover:bg-emerald-500 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Bingo Board
            </button>

            <button
              type="button"
              onClick={async () => {
                const ok = await copyTextToClipboard(
                  buildBingoShareText({ bingoState, difficulty })
                );
                if (ok) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-white/10 cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              {copied ? 'Copied!' : 'Share'}
            </button>

            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl glass-panel border border-[#D6CEBC] dark:border-white/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Games
            </button>
          </div>

          {revealMode && (
            <p className="text-center text-xs font-medium text-[#166534] dark:text-emerald-300">
              Tap any tile on the board below to inspect matching players from this deck.
            </p>
          )}
        </div>
      </div>

      {/* Reveal Matching Players Modal */}
      {revealTile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={onCloseReveal}
        >
          <div
            className="w-full max-w-lg max-h-[82vh] flex flex-col overflow-hidden rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#D5CCB8] dark:border-[#2A303A] bg-[#14532D] dark:bg-[#0F2E1E] px-5 py-3.5 text-white">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                  Matching Deck Players ({revealPlayers?.length || 0})
                </div>
                <h3 className="font-display text-2xl font-extrabold leading-tight text-white truncate">
                  {revealTile.label || revealTile.code}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseReveal}
                aria-label="Close reveal modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto divide-y divide-[#D8D5CC]/60 dark:divide-[#2A303A]/70 p-2 sm:p-3">
              {!revealPlayers || revealPlayers.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching players found in this deck.
                </div>
              ) : (
                revealPlayers.map((player) => {
                  const isClaimedPlayer =
                    claimedPlayerId != null && player.id === claimedPlayerId;
                  const awards = getAwardBadges(player);
                  const bestRuns = player.stats?.bestSeasonRuns ?? null;
                  const bestWkts = player.stats?.bestSeasonWickets ?? null;

                  return (
                    <div
                      key={player.id || player.name}
                      className={`rounded-xl px-3 py-2.5 ${
                        isClaimedPlayer
                          ? 'bg-emerald-50 dark:bg-emerald-950/40'
                          : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {player.name}
                            </span>
                            {isClaimedPlayer && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#166534] dark:bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                                Claimed
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {player.country || player.nationality || '—'}
                            {player.teams?.length
                              ? ` • ${player.teams.join(', ')}`
                              : ''}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          <span>M {player.stats?.matches ?? player.matches ?? 0}</span>
                          <span>R {player.stats?.runs ?? 0}</span>
                          <span>W {player.stats?.wickets ?? 0}</span>
                        </div>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {bestRuns != null && bestRuns > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            Best R: {bestRuns}
                          </span>
                        )}
                        {bestWkts != null && bestWkts > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            Best W: {bestWkts}
                          </span>
                        )}
                        {player.stats?.hundreds > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            100s: {player.stats.hundreds}
                          </span>
                        )}
                        {player.stats?.fifties > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            50s: {player.stats.fifties}
                          </span>
                        )}
                        {player.stats?.sixes > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            6s: {player.stats.sixes}
                          </span>
                        )}
                        {player.seasons > 0 && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            Ssns: {player.seasons}
                          </span>
                        )}
                        {player.firstSeason && (
                          <span className="rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            Debut: {player.firstSeason}
                          </span>
                        )}
                        {awards.map((award) => (
                          <span
                            key={award.label}
                            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${award.color}`}
                          >
                            <Award className="h-2.5 w-2.5" />
                            {award.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
