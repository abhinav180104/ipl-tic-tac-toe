import { ArrowLeft, Crown, Flame, Lightbulb, Play, Star, Target, Trophy } from 'lucide-react';
import CollapsibleHowToPlay from '../CollapsibleHowToPlay.jsx';

const POOL_OPTIONS = [
  {
    id: 'superstars',
    label: 'Superstars',
    meta: '85+ Matches & Awards · 119',
    shortMeta: '119 legends',
    description: 'Iconic IPL legends, captains & Cap/MVP winners.',
    icon: Crown,
    activeClass:
      'border-[#166534] dark:border-emerald-500 border-t-[3px] border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35',
    badgeClass:
      'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
    titleClass: 'text-[#14532D] dark:text-emerald-300',
  },
  {
    id: 'standard',
    label: 'Stars',
    meta: '35+ IPL Matches · 237',
    shortMeta: '237 stars',
    description: 'Recognizable IPL stars & regulars.',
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
    meta: '15+ IPL Matches · 389',
    shortMeta: '389 players',
    description: 'Deeper archive of squad players & cult heroes.',
    icon: Flame,
    activeClass:
      'border-[#B91C1C] dark:border-red-500 border-t-[3px] border-t-[#B91C1C] dark:border-t-red-400 bg-red-50/70 dark:bg-red-950/35',
    badgeClass:
      'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800/60',
    titleClass: 'text-[#991B1B] dark:text-red-300',
  },
];

const EXAMPLE_ROWS = [
  {
    name: 'AB de Villiers',
    rank: '#2',
    label: 'Scorching',
    barClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800',
    labelClass: 'text-emerald-700 dark:text-emerald-300',
    width: '94%',
  },
  {
    name: 'Rohit Sharma',
    rank: '#94',
    label: 'Warm',
    barClass: 'bg-amber-400 dark:bg-amber-500',
    badgeClass: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
    labelClass: 'text-amber-700 dark:text-amber-300',
    width: '56%',
  },
  {
    name: 'Rashid Khan',
    rank: '#512',
    label: 'Cold',
    barClass: 'bg-rose-400 dark:bg-rose-500/80',
    badgeClass: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70',
    labelClass: 'text-rose-700 dark:text-rose-300',
    width: '18%',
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
  const selectedLabel =
    poolMode === 'superstars' ? 'Superstars' : poolMode === 'hard' ? 'Hard' : 'Stars';

  return (
    <div className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3.5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        {totalWins > 0 && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>
              {totalWins} Win{totalWins === 1 ? '' : 's'}
            </span>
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
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-sky-300">
              <Target className="h-3 w-3" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
              Similarity · Unlimited Guesses
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
            IPL Contexto
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-lg leading-relaxed hidden sm:block">
            Find the secret IPL cricketer (<strong className="text-white">#1</strong>). Every guess is ranked from #1 to #808 based on how closely they match in shared teammates, era, franchises, country &amp; role.
          </p>
        </div>
      </div>

      {/* Side-by-side PC layout: Setup + Example on left, How to Play on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 items-start">
      <div className="space-y-3">
      {/* Difficulty Pool & Play Card */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-4 space-y-3.5 shadow-sm">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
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
                  className={`card-sheen rounded-xl border p-2 sm:p-3 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                    isSelected
                      ? opt.activeClass
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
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
                  </div>
                  <div className="mt-0.5 sm:mt-1 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    <span className="sm:hidden">{opt.shortMeta}</span>
                    <span className="hidden sm:inline">{opt.meta}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-snug hidden sm:block">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start CTA */}
        <button
          type="button"
          onClick={onStart}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] dark:bg-sky-600 hover:bg-[#0369A1] dark:hover:bg-sky-500 px-4 py-3 min-h-[44px] text-xs sm:text-sm font-bold uppercase tracking-wider text-white whitespace-nowrap shadow-sm transition cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current shrink-0" />
          <span className="sm:hidden">Play Contexto · {selectedLabel}</span>
          <span className="hidden sm:inline">Play IPL Contexto ({selectedLabel})</span>
        </button>
      </div>

      {/* Compact 2x2 Visual Example Card */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-2 shadow-sm">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-0.5">
          Example (if secret player #1 is Virat Kohli)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {EXAMPLE_ROWS.map((row) => (
            <div
              key={row.name}
              className="rounded-lg border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/60 px-2.5 py-1.5"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{row.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[10px] font-bold ${row.labelClass}`}>{row.label}</span>
                  <span className={`rounded px-1.5 py-0.5 font-display text-xs font-extrabold tabular-nums ${row.badgeClass}`}>
                    {row.rank}
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-[#1E232B] overflow-hidden">
                <div className={`h-full rounded-full ${row.barClass}`} style={{ width: row.width }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>

      {/* Clear Visual Rules Card */}
      <CollapsibleHowToPlay title="How to Play">
        <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#0284C7] dark:text-sky-400">
              1. Guess Anyone
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              Unlimited guesses from all <strong className="text-slate-800 dark:text-slate-200">808 IPL cricketers</strong>.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
              2. Lower = Closer
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              The secret player is <strong className="text-slate-800 dark:text-slate-200">#1</strong>. Green means very close; red means far.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#B45309] dark:text-amber-400">
              3. Spot Links
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              Ranked by <strong className="text-slate-800 dark:text-slate-200">teammates</strong>, franchises, era, country &amp; role.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-300">
          <Lightbulb className="h-3.5 w-3.5 shrink-0" />
          <span>
            <strong>Stuck?</strong> Tap <strong>Hint</strong> anytime to reveal a player ranked halfway closer to #1 (x/2).
          </span>
        </div>
        </div>
      </CollapsibleHowToPlay>
      </div>
    </div>
  );
}
