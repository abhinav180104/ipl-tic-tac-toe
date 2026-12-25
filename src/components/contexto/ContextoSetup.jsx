import { ArrowLeft, Flame, Play, Star, Trophy } from 'lucide-react';

const POOL_OPTIONS = [
  {
    id: 'standard',
    label: 'Stars',
    meta: '35+ IPL Matches · 237 Players',
    description: 'Recognizable IPL stars, captains & legends from 2008 to 2026.',
    icon: Star,
    activeClass:
      'border-[#0284C7] dark:border-sky-500 border-t-[3px] border-t-[#0284C7] dark:border-t-sky-400 bg-sky-50/70 dark:bg-sky-950/35',
    badgeClass:
      'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800/60',
    titleClass: 'text-[#0369A1] dark:text-sky-300',
  },
  {
    id: 'hard',
    label: 'Hard',
    meta: '15+ IPL Matches · 389 Players',
    description: 'Deeper IPL archive including regulars, specialists & cult heroes.',
    icon: Flame,
    activeClass:
      'border-[#B91C1C] dark:border-red-500 border-t-[3px] border-t-[#B91C1C] dark:border-t-red-400 bg-red-50/70 dark:bg-red-950/35',
    badgeClass:
      'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800/60',
    titleClass: 'text-[#991B1B] dark:text-red-300',
  },
];

export default function ContextoSetup({
  poolMode,
  onPoolModeChange,
  stats,
  onStart,
  onBackToHub,
}) {
  const totalWins = stats?.totalWins ?? 0;
  const bestGuesses = stats?.bestGuesses ?? null;

  return (
    <div className="mx-auto w-full max-w-2xl py-2 sm:py-5 space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#F6F5F0] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        {totalWins > 0 && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>{totalWins} Win{totalWins === 1 ? '' : 's'}</span>
            {bestGuesses !== null && (
              <>
                <span className="h-3 w-px bg-[#D8D5CC] dark:bg-[#2A303A]" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  Best: {bestGuesses}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hero Pitch Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] p-5 sm:p-6 text-white shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
        }}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/25 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            <span>Similarity · Unlimited Guesses</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
            IPL Contexto
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-lg leading-relaxed">
            Guess the secret IPL cricketer (<strong className="text-white">#1</strong>). Every guess is ranked from #1 to #808 by how closely they match in shared teammates, era, franchises, nationality &amp; role.
          </p>
        </div>
      </div>

      {/* Setup Card */}
      <div className="rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] p-4 sm:p-5 space-y-4 shadow-sm">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Select Difficulty Pool
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {POOL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = poolMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPoolModeChange(opt.id)}
                  className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? opt.activeClass
                      : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`h-4 w-4 ${
                          isSelected ? opt.titleClass : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      <span
                        className={`font-display text-xl font-extrabold uppercase tracking-tight ${
                          isSelected ? opt.titleClass : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {opt.label}
                      </span>
                    </div>
                    {isSelected && (
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${opt.badgeClass}`}
                      >
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {opt.meta}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* How Scoring Works Strip */}
        <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-3.5 py-2.5 text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Ranking Signals:
          </span>
          <span>
            Teammate Seasons (44%) · Franchises (14%) · Era (14%) · Country (14%) · Role &amp; Stats (14%)
          </span>
        </div>

        {/* Start CTA */}
        <button
          type="button"
          onClick={onStart}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] dark:bg-sky-600 hover:bg-[#0369A1] dark:hover:bg-sky-500 px-4 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current" />
          Play IPL Contexto ({poolMode === 'hard' ? 'Hard' : 'Stars'})
        </button>
      </div>
    </div>
  );
}
