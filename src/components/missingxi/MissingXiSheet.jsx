import { Plane } from 'lucide-react';
import { TEAMS } from '../../data/teams.js';

const ROLE_STYLES = {
  WK: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/25',
  BAT: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/25',
  AR: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/25',
  BOWL: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/25',
};

const LIGHT_BG_TEAMS = new Set(['CSK']);

export default function MissingXiSheet({
  team,
  foundIds,
  status,
  lastFoundId,
  wicketsLost = 0,
}) {
  const foundSet = new Set(foundIds || []);
  const isFinished = status !== 'playing';
  const showCountryHint = wicketsLost >= 3;
  const teamMeta = TEAMS[team.code];
  const bg = teamMeta?.primaryColor || '#334155';
  const isLight = LIGHT_BG_TEAMS.has(team.code);
  const teamFoundCount = team.xi.filter((s) => foundSet.has(s.id)).length;

  return (
    <div
      className="w-full rounded-2xl border-2 border-[#166534]/40 dark:border-emerald-800/60 bg-[#14532D] dark:bg-[#0D261A] p-1.5 shadow-md"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 28px, transparent 28px, transparent 56px)',
      }}
    >
      <div className="overflow-hidden rounded-xl border border-[#14532D]/40 dark:border-emerald-900 bg-[#FBF8F1] dark:bg-[#171B21]">
        {/* Team Scorecard Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#D5CCB8] dark:border-[#242933] bg-[#EFE9DC]/80 dark:bg-[#12161C]">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex h-6 w-11 shrink-0 items-center justify-center rounded font-display text-xs font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
                isLight ? 'text-slate-950' : 'text-white'
              }`}
              style={{ backgroundColor: bg }}
            >
              {team.code}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                {teamMeta?.name || team.code}
              </div>
              <div className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {team.score}
              </div>
            </div>
          </div>

          <span className="shrink-0 font-mono text-xs font-extrabold text-slate-700 dark:text-slate-200 tabular-nums">
            {teamFoundCount}/11
          </span>
        </div>

        {/* 11 Player Rows */}
        <div className="divide-y divide-[#D5CCB8] dark:divide-[#242933]">
          {team.xi.map((slot) => {
            const isFound = foundSet.has(slot.id);
            const isMissedReveal = isFinished && !isFound;
            const isJustFound = lastFoundId === slot.id;
            const roleClass =
              ROLE_STYLES[slot.role] ||
              'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/25';

            return (
              <div
                key={slot.id}
                className={`flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 transition ${
                  isFound
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/50'
                    : isMissedReveal
                    ? 'bg-red-50/70 dark:bg-red-950/30'
                    : 'bg-[#FBF8F1] dark:bg-[#171B21]'
                } ${isJustFound ? 'animate-pop' : ''}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-display text-[11px] font-extrabold tabular-nums ${
                      isFound
                        ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                        : isMissedReveal
                        ? 'bg-[#B91C1C] dark:bg-red-700 text-white'
                        : 'bg-[#EFE9DC] dark:bg-[#0F1216] border border-[#D5CCB8] dark:border-[#2A303A] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {slot.pos}
                  </span>

                  <span
                    className={`inline-flex w-9 shrink-0 items-center justify-center rounded border px-1 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${roleClass}`}
                  >
                    {slot.role}
                  </span>

                  {slot.isOverseas ? (
                    <span
                      className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-indigo-700 dark:text-indigo-400"
                      title="Overseas player"
                      aria-label="Overseas player"
                    >
                      <Plane className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="inline-block h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}

                  {isFound || isMissedReveal ? (
                    <span
                      className={`text-xs font-bold truncate ${
                        isFound
                          ? 'text-slate-900 dark:text-white'
                          : 'text-red-900 dark:text-red-200'
                      }`}
                    >
                      {slot.name}
                    </span>
                  ) : showCountryHint ? (
                    <span className="rounded border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-300 truncate">
                      {slot.country}
                    </span>
                  ) : (
                    <span className="h-2.5 w-16 sm:w-24 rounded-full bg-slate-300/60 dark:bg-slate-700/70" />
                  )}
                </div>

                <span
                  className={`shrink-0 font-mono text-[11px] font-bold tabular-nums ${
                    isFound
                      ? 'text-[#166534] dark:text-emerald-300'
                      : isMissedReveal
                      ? 'text-[#B91C1C] dark:text-red-300'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {slot.statLine}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
