import { ArrowLeft, Crown, Flame, Play, Route, Star, Trophy } from 'lucide-react';
import CollapsibleHowToPlay from '../CollapsibleHowToPlay.jsx';

const POOL_OPTIONS = [
  {
    id: 'superstars',
    label: 'Superstars',
    meta: '3+ Teams & 60+ Matches',
    shortMeta: '3+ teams · 60+m',
    description: 'Iconic IPL journeymen like Jadeja, DK, Dhawan, Gayle & Maxwell.',
    icon: Crown,
    activeClass:
      'border-[#166534] dark:border-emerald-500 border-t-[3px] border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35',
    titleClass: 'text-[#14532D] dark:text-emerald-300',
  },
  {
    id: 'standard',
    label: 'Stars',
    meta: '2+ Teams & 40+ Matches',
    shortMeta: '2+ teams · 40+m',
    description: 'Adds 2-team legends like Rohit, Dhoni, AB de Villiers & Rashid.',
    icon: Star,
    activeClass:
      'border-[#0284C7] dark:border-sky-500 border-t-[3px] border-t-[#0284C7] dark:border-t-sky-400 bg-sky-50/70 dark:bg-sky-950/35',
    titleClass: 'text-[#0369A1] dark:text-sky-300',
  },
  {
    id: 'hard',
    label: 'Hard',
    meta: '2+ Teams & 15+ Matches',
    shortMeta: '2+ teams · 15+m',
    description: 'Deeper archive including squad regulars & cult heroes.',
    icon: Flame,
    activeClass:
      'border-[#B91C1C] dark:border-red-500 border-t-[3px] border-t-[#B91C1C] dark:border-t-red-400 bg-red-50/70 dark:bg-red-950/35',
    titleClass: 'text-[#991B1B] dark:text-red-300',
  },
];

export default function CareerPathSetup({
  poolMode,
  onPoolModeChange,
  stats,
  onStart,
  onBackToHub,
}) {
  const totalSolved = stats?.totalSolved ?? 0;
  const bestStreak = stats?.bestStreak ?? 0;
  const selectedLabel =
    poolMode === 'superstars' ? 'Superstars' : poolMode === 'hard' ? 'Hard' : 'Stars';

  return (
    <div className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        {totalSolved > 0 && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>{totalSolved} Solved</span>
            {bestStreak > 0 && (
              <>
                <span className="h-3 w-px bg-[#D8D5CC] dark:bg-[#2A303A]" />
                <span className="text-rose-700 dark:text-rose-400">
                  Best Streak: {bestStreak}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hero Pitch Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-3 sm:px-6 sm:py-5 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
        }}
      >
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-36 opacity-20 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-rose-300">
              <Route className="h-3 w-3" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
              Timeline · 3 Wickets
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
            IPL Career Path
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-lg leading-relaxed hidden sm:block">
            Name the IPL cricketer from their chronological franchise journey. Every path is verified <strong className="text-white">100% unique</strong> across all 808 players.
          </p>
        </div>
      </div>

      {/* Side-by-side PC layout: Pool Selector on left, How to Play on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 items-stretch">
      {/* Pool Selector */}
      <div className="flex flex-col justify-between rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-4 space-y-3.5 shadow-sm">
        <div className="space-y-3.5">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Select Difficulty Pool
          </h2>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
            {POOL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = poolMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPoolModeChange(opt.id)}
                  className={`card-sheen rounded-xl border p-2 sm:p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                    isSelected
                      ? opt.activeClass
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                    <Icon
                      className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${
                        isSelected ? opt.titleClass : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    <span
                      className={`font-display text-sm sm:text-lg font-extrabold uppercase tracking-tight truncate ${
                        isSelected ? opt.titleClass : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {opt.label}
                    </span>
                  </div>
                  <div className="mt-0.5 sm:mt-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    <span className="sm:hidden">{opt.shortMeta}</span>
                    <span className="hidden sm:inline">{opt.meta}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-snug hidden sm:block">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Example Career Path Strip */}
        <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#EFE9DC]/70 dark:bg-[#0F1216]/60 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
              Example:
            </span>
            {[
              { code: 'RR', cls: 'bg-[#EA1A85] text-white' },
              { code: 'KTK', cls: 'bg-[#4B2C6B] text-white' },
              { code: 'CSK', cls: 'bg-[#F9CD05] text-slate-950' },
              { code: 'GL', cls: 'bg-[#E04F16] text-white' },
              { code: 'CSK', cls: 'bg-[#F9CD05] text-slate-950' },
            ].map((step, i) => (
              <span key={`${step.code}-${i}`} className="inline-flex items-center gap-1">
                {i > 0 && (
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">→</span>
                )}
                <span className={`rounded px-1.5 py-0.5 font-display text-[11px] font-extrabold tracking-tight ${step.cls}`}>
                  {step.code}
                </span>
              </span>
            ))}
          </div>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            Ravindra Jadeja
          </span>
        </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E11D48] dark:bg-rose-600 hover:bg-[#BE123C] dark:hover:bg-rose-500 px-4 py-3 min-h-[44px] text-xs sm:text-sm font-bold uppercase tracking-wider text-white whitespace-nowrap shadow-sm transition cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current shrink-0" />
          <span className="sm:hidden">Play Career Path · {selectedLabel}</span>
          <span className="hidden sm:inline">Play IPL Career Path ({selectedLabel})</span>
        </button>
      </div>

      {/* How It Works */}
      <CollapsibleHowToPlay title="How to Play (3 Wickets)" className="flex flex-col justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#E11D48] dark:text-rose-400">
              Start · 3/3 Wickets
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              See the player&apos;s <strong className="text-slate-800 dark:text-slate-200">franchises</strong> in chronological order.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#B45309] dark:text-amber-400">
              After Wicket 1
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              <strong className="text-slate-800 dark:text-slate-200">Stint years</strong> unlock on every team in the timeline.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
              After Wicket 2
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              <strong className="text-slate-800 dark:text-slate-200">Country &amp; Playing Role</strong> unlock for the final wicket.
            </p>
          </div>
        </div>
      </CollapsibleHowToPlay>
      </div>
    </div>
  );
}
