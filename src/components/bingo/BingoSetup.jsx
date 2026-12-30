import {
  ArrowLeft,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  Play,
  Timer,
  Trophy,
} from 'lucide-react';
import CollapsibleHowToPlay from '../CollapsibleHowToPlay.jsx';

const TIMER_STOPS = [
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 45, label: '45s' },
  { value: null, label: '∞' },
];

const PRESET_OPTIONS = [
  {
    id: 'mixed',
    label: 'Mixed',
    description: 'Teams, countries, stats & awards',
  },
  {
    id: 'all-teams',
    label: 'All Teams',
    description: 'All 15 IPL franchises + 1 combo',
  },
  {
    id: 'active-teams',
    label: 'Active Teams Only',
    description: '10 current teams + 6 dual combos',
  },
];

import { BINGO_DIFFICULTIES } from '../../utils/bingoEngine.js';

const DIFFICULTY_OPTIONS = [
  {
    id: 'easy',
    ...BINGO_DIFFICULTIES.easy,
    activeClass:
      'border-[#166534] dark:border-emerald-500 border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40',
    labelClass: 'text-[#14532D] dark:text-emerald-300',
  },
  {
    id: 'medium',
    ...BINGO_DIFFICULTIES.medium,
    activeClass:
      'border-[#B45309] dark:border-amber-500 border-t-[#B45309] dark:border-t-amber-400 bg-amber-50/70 dark:bg-amber-950/35',
    labelClass: 'text-[#92400E] dark:text-amber-300',
  },
  {
    id: 'hard',
    ...BINGO_DIFFICULTIES.hard,
    activeClass:
      'border-[#B91C1C] dark:border-red-500 border-t-[#B91C1C] dark:border-t-red-400 bg-red-50/70 dark:bg-red-950/35',
    labelClass: 'text-[#991B1B] dark:text-red-300',
  },
];

export default function BingoSetup({
  preset,
  onPresetChange,
  difficulty,
  onDifficultyChange,
  timerDuration,
  onTimerDurationChange,
  stats,
  onStart,
  onBackToHub,
}) {
  const activeDifficulty = BINGO_DIFFICULTIES[difficulty] || BINGO_DIFFICULTIES.medium;
  const stopIndex = Math.max(
    0,
    TIMER_STOPS.findIndex((s) => s.value === timerDuration)
  );
  const currentStop = TIMER_STOPS[stopIndex];
  const isUnlimited = timerDuration === null;
  const safeStats = {
    wins: stats?.wins ?? 0,
    losses: stats?.losses ?? 0,
    streak: stats?.streak ?? 0,
    bestRemaining: stats?.bestRemaining ?? null,
  };

  return (
    <div className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/80 dark:border-white/10 bg-[#FBF8F1]/75 dark:bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
          4×4 · FULL HOUSE
        </span>
      </div>

      {/* Mowed-Turf Cricket Stadium Hero Header */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-3 sm:px-5 sm:py-4 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 28px, transparent 28px, transparent 56px)',
        }}
      >
          {/* Decorative overhead cricket pitch & boundary arc */}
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

          <div className="relative z-10 space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-violet-300">
                <LayoutGrid className="h-3 w-3" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
                4×4 Card Matching
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
              IPL Bingo
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-md leading-relaxed hidden sm:block">
              One cricketer at a time from a {activeDifficulty.deckSize}-player deck. Scan the pitch, match them to a square, and complete your innings before the deck runs dry.
            </p>

            <div className="pt-1 hidden sm:flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md bg-emerald-500/25 border border-emerald-300/35 px-2.5 py-1 text-emerald-50">
                {activeDifficulty.deckSize}-Player Deck
              </span>
              <span className="rounded-md bg-amber-500/30 border border-amber-300/35 px-2.5 py-1 text-amber-50">
                Full House · 16 Tiles
              </span>
              <span className="rounded-md bg-sky-500/25 border border-sky-300/35 px-2.5 py-1 text-sky-50">
                Skip: -1 Card
              </span>
              <span className="rounded-md bg-red-600/40 border border-red-300/35 px-2.5 py-1 text-red-50">
                Wrong: -2 Cards
              </span>
            </div>
          </div>
        </div>

      {/* Side-by-side PC layout: Setup Controls on left, How to Play on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 items-start">
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-sm overflow-hidden">
        <div className="space-y-3 p-3.5 sm:p-4">
          {/* Preset picker */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Layers className="h-3.5 w-3.5 text-[#166534] dark:text-emerald-400" />
              Board Preset
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {PRESET_OPTIONS.map((option) => {
                const active = preset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onPresetChange(option.id)}
                    className={`card-sheen rounded-xl border border-t-[3px] p-2 sm:p-2.5 text-center sm:text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                      active
                        ? 'border-[#166534] dark:border-emerald-500 border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40'
                        : 'border-[#D5CCB8] dark:border-[#2A303A] border-t-transparent bg-[#EFE9DC]/60 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div
                      className={`text-xs sm:text-sm font-bold whitespace-nowrap ${
                        active
                          ? 'text-[#14532D] dark:text-emerald-300'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      <span className="sm:hidden">{option.id === 'active-teams' ? 'Active' : option.label}</span>
                      <span className="hidden sm:inline">{option.label}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400 hidden sm:block">
                      {option.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty selector */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-[#B45309] dark:text-amber-400" />
              Difficulty
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {DIFFICULTY_OPTIONS.map((option) => {
                const active = difficulty === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onDifficultyChange(option.id)}
                    className={`card-sheen rounded-xl border border-t-[3px] p-2 sm:p-2.5 text-center sm:text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                      active
                        ? option.activeClass
                        : 'border-[#D5CCB8] dark:border-[#2A303A] border-t-transparent bg-[#EFE9DC]/60 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div
                      className={`text-xs sm:text-sm font-bold ${
                        active
                          ? option.labelClass
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {option.label}
                    </div>
                    <div className="mt-0.5 text-[10px] sm:text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {option.deckSize} cards
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shot Clock 4-stop slider */}
          <div className="rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC]/70 dark:bg-[#0F1216]/70 px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    !isUnlimited
                      ? 'border-[#B91C1C]/30 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300'
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isUnlimited ? (
                    <InfinityIcon className="h-4 w-4" />
                  ) : (
                    <Timer className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Shot Clock
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isUnlimited
                      ? 'No time limit per player'
                      : `Auto-skips after ${timerDuration}s`}
                  </div>
                </div>
              </div>

              <span
                className={`inline-flex min-w-[44px] items-center justify-center rounded-lg px-2.5 py-1 font-display text-base font-extrabold leading-none tabular-nums ${
                  isUnlimited
                    ? 'border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] text-slate-700 dark:text-slate-300'
                    : 'bg-[#B91C1C] dark:bg-red-600 text-white'
                }`}
              >
                {currentStop.label}
              </span>
            </div>

            <div className="px-0.5">
              <input
                type="range"
                min={0}
                max={TIMER_STOPS.length - 1}
                step={1}
                value={stopIndex}
                onChange={(e) => {
                  const next = TIMER_STOPS[Number(e.target.value)];
                  if (next) onTimerDurationChange(next.value);
                }}
                aria-label="Shot Clock Duration"
                className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 accent-[#B91C1C] dark:accent-red-500 cursor-pointer"
              />
              <div className="mt-1.5 flex items-center justify-between">
                {TIMER_STOPS.map((stop, idx) => {
                  const active = idx === stopIndex;
                  return (
                    <button
                      key={stop.label}
                      type="button"
                      onClick={() => onTimerDurationChange(stop.value)}
                      className={`min-w-[40px] rounded-md px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        active
                          ? 'text-[#B91C1C] dark:text-red-400'
                          : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      {stop.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Start button */}
          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#166534] dark:bg-emerald-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#14532D] dark:hover:bg-emerald-500 active:scale-[0.99] cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Take the Pitch
          </button>
        </div>
      </div>

      {/* Right Column: How to Play + Record Strip */}
      <div className="space-y-3">
      <CollapsibleHowToPlay title="How to Play">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#7C3AED] dark:text-violet-400">
              1. Inspect Pitch
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              Scan all <strong className="text-slate-800 dark:text-slate-200">16 tiles</strong> before drawing your first player (shuffle anytime).
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#B91C1C] dark:text-red-400">
              2. Skip vs Wrong
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              Skipping discards <strong className="text-slate-800 dark:text-slate-200">-1 card</strong> safely. A wrong guess burns <strong className="text-slate-800 dark:text-slate-200">-2 cards</strong> total.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
            <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
              3. Full House
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-snug">
              Fill all <strong className="text-slate-800 dark:text-slate-200">16 tiles</strong> before the deck runs dry, then inspect deck matches post-game.
            </p>
          </div>
        </div>
      </CollapsibleHowToPlay>

      {/* Stadium Scoreboard Record Strip */}
      <div className="overflow-hidden rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] shadow-sm">
        <div className="bg-[#14532D] dark:bg-[#0F2E1E] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
          {activeDifficulty.label} Record
        </div>
        <div className="grid grid-cols-4 divide-x divide-[#D8D5CC] dark:divide-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21]">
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
      </div>
      </div>
    </div>
  );
}
