import { useState, useMemo } from 'react';
import { ArrowLeft, Check, ListOrdered, Shuffle, Trophy } from 'lucide-react';
import { TEAMS } from '../../data/teams.js';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'all-time', label: 'All-Time' },
  { id: 'country', label: 'Countries' },
  { id: 'franchise', label: 'Franchises' },
];

export default function TenableList({ puzzles, progress, onSelectPuzzle, onBackToHub }) {
  const [category, setCategory] = useState('all');

  const solvedCount = useMemo(
    () => puzzles.filter((p) => progress?.[p.id]?.completed).length,
    [puzzles, progress]
  );

  const filtered = useMemo(
    () => (category === 'all' ? puzzles : puzzles.filter((p) => p.category === category)),
    [puzzles, category]
  );

  const counts = useMemo(() => {
    const map = { all: puzzles.length, 'all-time': 0, country: 0, franchise: 0 };
    for (const p of puzzles) map[p.category] = (map[p.category] || 0) + 1;
    return map;
  }, [puzzles]);

  const handlePlayRandom = () => {
    const unsolved = puzzles.filter((p) => !progress?.[p.id]?.completed);
    const pool = unsolved.length > 0 ? unsolved : puzzles;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) onSelectPuzzle(chosen);
  };

  return (
    <div className="mx-auto w-full max-w-3xl py-1 sm:py-3 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#F6F5F0] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        <div className="inline-flex items-center gap-2.5 rounded-md border border-slate-200/80 dark:border-white/10 bg-[#FAF9F5]/75 dark:bg-white/[0.04] px-2.5 py-1">
          <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {solvedCount}/{puzzles.length}
          </span>
          <div className="w-16 h-1.5 rounded-sm bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#B45309] dark:bg-amber-400 transition-all duration-300"
              style={{ width: `${(solvedCount / Math.max(1, puzzles.length)) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Solved
          </span>
        </div>
      </div>

      {/* Mowed-Turf Hero Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-5 py-4 sm:px-6 sm:py-5 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 28px, transparent 28px, transparent 56px)',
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

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-amber-300">
                <ListOrdered className="h-3 w-3" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
                Top-10 Trivia · 3 Wickets
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
              IPL Tenable
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-md leading-relaxed">
              Name all 10 ranked IPL cricketers on the tower before you lose all 3 wickets.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePlayRandom}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-sm transition cursor-pointer"
          >
            <Shuffle className="h-4 w-4" />
            Play Random
          </button>
        </div>
      </div>

      {/* How to Play Card */}
      <div className="rounded-2xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] p-4 space-y-2.5 shadow-sm">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          How to Play (3 Wickets)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#B45309] dark:text-amber-400">
              1. Pick a Top-10
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Choose from <strong className="text-slate-800 dark:text-slate-200">45 ranked lists</strong> across All-Time, Countries &amp; Franchise leaders.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#B91C1C] dark:text-red-400">
              2. 3 Wickets
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Name all 10 ranked players before losing <strong className="text-slate-800 dark:text-slate-200">3 wickets</strong>. Duplicates are free.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
              3. Wicket Hints
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Wicket 1 reveals <strong className="text-slate-800 dark:text-slate-200">Country/Era &amp; stats</strong>; Wicket 2 adds franchise years.
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-[#166534] dark:border-emerald-500 bg-[#166534] dark:bg-emerald-600 text-white'
                  : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] text-slate-700 dark:text-slate-300 hover:bg-[#F6F5F0] dark:hover:bg-[#1F252E]'
              }`}
            >
              {cat.label} ({counts[cat.id] || 0})
            </button>
          );
        })}
      </div>

      {/* Puzzle Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {filtered.map((puzzle) => {
          const entry = progress?.[puzzle.id];
          const isCompleted = Boolean(entry?.completed);
          const team = puzzle.teamCode ? TEAMS[puzzle.teamCode] : null;
          const accent = team?.primaryColor || (puzzle.category === 'country' ? '#1D4ED8' : '#B45309');

          return (
            <button
              key={puzzle.id}
              type="button"
              onClick={() => onSelectPuzzle(puzzle)}
              className={`group flex flex-col justify-between rounded-xl border border-t-[3px] p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                isCompleted
                  ? 'border-emerald-500/40 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20'
                  : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500'
              }`}
              style={{ borderTopColor: accent }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {puzzle.flag ? <span>{puzzle.flag}</span> : null}
                    {team ? team.code : puzzle.category === 'country' ? puzzle.country : 'All-Time'}
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#166534] dark:bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                      10/10
                    </span>
                  ) : entry?.bestScore > 0 ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:text-amber-300">
                      <Trophy className="h-2.5 w-2.5" />
                      {entry.bestScore}/10
                    </span>
                  ) : null}
                </div>

                <h2 className="font-display text-lg font-extrabold uppercase leading-tight tracking-tight text-slate-900 dark:text-white">
                  {puzzle.title}
                </h2>
                <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400 line-clamp-2">
                  {puzzle.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
