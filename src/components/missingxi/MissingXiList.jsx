import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Search,
  Shuffle,
  Trophy,
  UsersRound,
  X,
} from 'lucide-react';
import { TEAMS } from '../../data/teams.js';
import CollapsibleHowToPlay from '../CollapsibleHowToPlay.jsx';

const TABS = [
  { id: 'finals', label: 'Finals' },
  { id: 'playoffs', label: 'Playoffs' },
  { id: 'league', label: 'League' },
];

const LIGHT_BG_TEAMS = new Set(['CSK']);

export default function MissingXiList({
  matches,
  progress,
  onSelectMatch,
  onBackToHub,
}) {
  const [activeTab, setActiveTab] = useState('finals');
  const [searchQuery, setSearchQuery] = useState('');

  const { counts, solvedByCat, totalSolved } = useMemo(() => {
    const c = { finals: 0, playoffs: 0, league: 0 };
    const s = { finals: 0, playoffs: 0, league: 0 };
    let solved = 0;
    for (const m of matches) {
      c[m.category] = (c[m.category] || 0) + 1;
      if (progress?.[m.id]?.completed) {
        s[m.category] = (s[m.category] || 0) + 1;
        solved += 1;
      }
    }
    return { counts: c, solvedByCat: s, totalSolved: solved };
  }, [matches, progress]);

  const isSearching = searchQuery.trim().length > 0;

  const visibleMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matches.filter((m) => m.category === activeTab);
    return matches.filter((m) => {
      const teamText = m.teams
        .map((t) => `${t.code} ${TEAMS[t.code]?.name || ''}`)
        .join(' ');
      const haystack = [m.season, m.stage, m.headline, m.result, m.venue, teamText]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [matches, activeTab, searchQuery]);

  const handlePlayRandom = () => {
    const unsolved = matches.filter((m) => !progress?.[m.id]?.completed);
    const pool = unsolved.length > 0 ? unsolved : matches;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) onSelectMatch(chosen);
  };

  return (
    <div className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        <div className="inline-flex items-center gap-2.5 rounded-md border border-[#D6CEBC] dark:border-white/10 bg-[#FBF8F1]/75 dark:bg-white/[0.04] px-2.5 py-1">
          <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {totalSolved}/{matches.length}
          </span>
          <div className="w-16 h-1.5 rounded-sm bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#4338CA] dark:bg-indigo-400 transition-all duration-300"
              style={{ width: `${(totalSolved / Math.max(1, matches.length)) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Solved
          </span>
        </div>
      </div>

      {/* Mowed-Turf Hero Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-3 sm:px-6 sm:py-4 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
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

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-indigo-300">
                <UsersRound className="h-3 w-3" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
                Iconic Matches · 5 Wickets
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white">
              IPL Missing XI
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-md leading-relaxed hidden sm:block">
              Guess the lineups from iconic IPL Finals, Playoffs &amp; League classics.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePlayRandom}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-400 hover:bg-indigo-300 px-4 py-2.5 min-h-[40px] text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-sm transition cursor-pointer"
          >
            <Shuffle className="h-4 w-4" />
            Play Random
          </button>
        </div>
      </div>

      {/* 2-Column PC Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px] gap-4 items-start">
        {/* Left Column: Tabs + Match Cards */}
        <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-3 shadow-sm min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#E2DAC9] dark:border-white/10">
            <div className="grid grid-cols-3 w-full sm:w-auto sm:flex items-center gap-1">
              {TABS.map((tab) => {
                const active = !isSearching && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSearchQuery('');
                    }}
                    className={`rounded-lg border px-1.5 sm:px-2.5 py-2 sm:py-1.5 text-[11px] font-bold text-center whitespace-nowrap transition cursor-pointer ${
                      active
                        ? 'border-[#4338CA] dark:border-indigo-500 bg-[#4338CA] dark:bg-indigo-600 text-white'
                        : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216]/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1F252E]'
                    }`}
                  >
                    {tab.label} ({counts[tab.id] || 0})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-52 shrink-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search year, team, moment…"
                className="w-full rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-8 pr-7 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#4338CA] dark:focus:border-indigo-500 focus:outline-none"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {visibleMatches.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                No matches found for &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:max-h-[420px] lg:overflow-y-auto pr-0.5">
              {visibleMatches.map((match) => {
                const entry = progress?.[match.id];
                const done = Boolean(entry?.completed);

                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => onSelectMatch(match)}
                    className={`group card-sheen flex flex-col justify-between rounded-xl border border-t-[3px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                      done
                        ? 'border-emerald-500/40 border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-[#D6CEBC] dark:border-white/10 border-t-[#4338CA] dark:border-t-indigo-400 bg-[#FBF8F1]/90 dark:bg-[#12161C] hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <span>
                          {match.season} · {match.stage}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#166534] dark:bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                            22/22
                          </span>
                        ) : entry?.bestScore > 0 ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:text-amber-300">
                            <Trophy className="h-2.5 w-2.5" />
                            {entry.bestScore}/22
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5">
                        {match.teams.map((t, i) => {
                          const team = TEAMS[t.code];
                          const bg = team?.primaryColor || '#334155';
                          const isLight = LIGHT_BG_TEAMS.has(t.code);
                          return (
                            <span key={t.code} className="inline-flex items-center gap-1.5">
                              {i === 1 && (
                                <span className="text-[10px] font-bold uppercase text-slate-400">vs</span>
                              )}
                              <span
                                className={`inline-flex h-5 w-10 items-center justify-center rounded font-display text-[11px] font-extrabold border border-black/10 dark:border-white/10 ${
                                  isLight ? 'text-slate-950' : 'text-white'
                                }`}
                                style={{ backgroundColor: bg }}
                              >
                                {t.code}
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400 leading-snug line-clamp-2">
                        {match.headline}
                      </p>
                    </div>

                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#4338CA] dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                      <span>Play</span>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: How to Play + Progress */}
        <div className="space-y-3">
          <CollapsibleHowToPlay title="How to Play (5 Wickets)">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
              <div className="rounded-xl border border-[#D6CEBC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#4338CA] dark:text-indigo-400">
                  1. Pick a Match
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Name all <strong className="text-slate-800 dark:text-slate-200">22 players</strong> from both Playing XIs using one search box.
                </p>
              </div>
              <div className="rounded-xl border border-[#D6CEBC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
                  2. Use Match Clues
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Every slot shows batting order, <strong className="text-slate-800 dark:text-slate-200">role, overseas flag &amp; match stats</strong> upfront.
                </p>
              </div>
              <div className="rounded-xl border border-[#D6CEBC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#B91C1C] dark:text-red-400">
                  3. 5 Wickets + Hint
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Duplicates are free. After <strong className="text-slate-800 dark:text-slate-200">3 wickets fall</strong>, Country clues unlock.
                </p>
              </div>
            </div>
          </CollapsibleHowToPlay>

          <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-2.5 shadow-sm">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Progress
            </h2>
            <div className="space-y-2">
              {[
                { id: 'finals', label: 'Finals', barClass: 'bg-[#4338CA] dark:bg-indigo-400' },
                { id: 'playoffs', label: 'Playoffs', barClass: 'bg-[#B45309] dark:bg-amber-400' },
                { id: 'league', label: 'League Classics', barClass: 'bg-[#166534] dark:bg-emerald-400' },
              ].map((row) => {
                const done = solvedByCat[row.id] || 0;
                const total = counts[row.id] || 0;
                const pct = total > 0 ? (done / total) * 100 : 0;
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {row.label}
                      </span>
                      <span className="font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        {done}/{total}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-white/10">
                      <div
                        className={`h-full ${row.barClass} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handlePlayRandom}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 px-3 py-2.5 min-h-[40px] text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-sm transition cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Play Random Unsolved
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
