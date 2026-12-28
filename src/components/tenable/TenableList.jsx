import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ListOrdered,
  Search,
  Shuffle,
  Trophy,
  X,
} from 'lucide-react';
import { TEAMS } from '../../data/teams.js';

const TABS = [
  { id: 'all-time', label: 'All-Time' },
  { id: 'country', label: 'Countries' },
  { id: 'franchise', label: 'Franchises' },
];

const LIGHT_BG_TEAMS = new Set(['CSK']);

function getShortLabel(title) {
  const parts = title.split(':');
  return parts.length > 1 ? parts.slice(1).join(':').trim() : title;
}

export default function TenableList({ puzzles, progress, onSelectPuzzle, onBackToHub }) {
  const [activeTab, setActiveTab] = useState('all-time');
  const [searchQuery, setSearchQuery] = useState('');

  const {
    allTimePuzzles,
    countryGroups,
    franchiseGroups,
    counts,
    solvedByCat,
    totalSolved,
  } = useMemo(() => {
    const allTime = [];
    const cMap = new Map();
    const cOrder = [];
    const fMap = new Map();
    const fOrder = [];
    const c = { 'all-time': 0, country: 0, franchise: 0 };
    const s = { 'all-time': 0, country: 0, franchise: 0 };
    let total = 0;

    for (const p of puzzles) {
      c[p.category] = (c[p.category] || 0) + 1;
      if (progress?.[p.id]?.completed) {
        s[p.category] = (s[p.category] || 0) + 1;
        total += 1;
      }

      if (p.category === 'all-time') {
        allTime.push(p);
      } else if (p.category === 'country') {
        const key = p.country || 'Other';
        if (!cMap.has(key)) {
          cMap.set(key, { country: key, flag: p.flag || '', puzzles: [] });
          cOrder.push(key);
        }
        cMap.get(key).puzzles.push(p);
      } else if (p.category === 'franchise') {
        const code = p.teamCode || 'OTHER';
        if (!fMap.has(code)) {
          fMap.set(code, { teamCode: code, team: TEAMS[code] || null, puzzles: [] });
          fOrder.push(code);
        }
        fMap.get(code).puzzles.push(p);
      }
    }

    return {
      allTimePuzzles: allTime,
      countryGroups: cOrder.map((k) => cMap.get(k)),
      franchiseGroups: fOrder.map((k) => fMap.get(k)),
      counts: c,
      solvedByCat: s,
      totalSolved: total,
    };
  }, [puzzles, progress]);

  const [selectedCountry, setSelectedCountry] = useState(
    () => countryGroups[0]?.country || ''
  );
  const [selectedTeam, setSelectedTeam] = useState(
    () => franchiseGroups[0]?.teamCode || ''
  );

  const activeCountryGroup =
    countryGroups.find((g) => g.country === selectedCountry) || countryGroups[0];
  const activeFranchiseGroup =
    franchiseGroups.find((g) => g.teamCode === selectedTeam) || franchiseGroups[0];

  const isSearching = searchQuery.trim().length > 0;
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return puzzles.filter((p) => {
      const teamName = p.teamCode ? TEAMS[p.teamCode]?.name || '' : '';
      const haystack = [p.title, p.subtitle, p.country || '', p.teamCode || '', teamName]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [puzzles, searchQuery]);

  const handlePlayRandom = () => {
    const unsolved = puzzles.filter((p) => !progress?.[p.id]?.completed);
    const pool = unsolved.length > 0 ? unsolved : puzzles;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) onSelectPuzzle(chosen);
  };

  const renderBadge = (puzzle) => {
    const entry = progress?.[puzzle.id];
    const isCompleted = Boolean(entry?.completed);
    if (isCompleted) {
      return (
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#166534] dark:bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
          10/10
        </span>
      );
    }
    if (entry?.bestScore > 0) {
      return (
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:text-amber-300">
          <Trophy className="h-2.5 w-2.5" />
          {entry.bestScore}/10
        </span>
      );
    }
    return null;
  };

  const renderPlayCard = (puzzle, accentColor, labelOverride = null) => {
    const isCompleted = Boolean(progress?.[puzzle.id]?.completed);
    return (
      <button
        key={puzzle.id}
        type="button"
        onClick={() => onSelectPuzzle(puzzle)}
        className={`group card-sheen flex flex-col justify-between rounded-xl border border-t-[3px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
          isCompleted
            ? 'border-emerald-500/40 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20'
            : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#12161C] hover:border-slate-400 dark:hover:border-slate-500'
        }`}
        style={{ borderTopColor: accentColor }}
      >
        <div className="w-full">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold uppercase leading-tight tracking-tight text-slate-900 dark:text-white">
              {labelOverride || puzzle.title}
            </h3>
            {renderBadge(puzzle)}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400 line-clamp-2">
            {puzzle.subtitle}
          </p>
        </div>

        <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309] dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
          <span>Play</span>
          <ArrowRight className="h-3 w-3" />
        </div>
      </button>
    );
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

        <div className="inline-flex items-center gap-2.5 rounded-md border border-slate-200/80 dark:border-white/10 bg-[#FBF8F1]/75 dark:bg-white/[0.04] px-2.5 py-1">
          <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {totalSolved}/{puzzles.length}
          </span>
          <div className="w-16 h-1.5 rounded-sm bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#B45309] dark:bg-amber-400 transition-all duration-300"
              style={{ width: `${(totalSolved / Math.max(1, puzzles.length)) * 100}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Solved
          </span>
        </div>
      </div>

      {/* Mowed-Turf Hero Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-5 py-3.5 sm:px-6 sm:py-4 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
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

      {/* Zero-Scroll 2-Column PC Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px] gap-4 items-start">
        {/* Left Column: Tabbed Zero-Scroll Interactive Picker */}
        <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-3 shadow-sm min-w-0">
          {/* Single-Row Tabs + Global Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#E7E4DC] dark:border-[#242933]">
            <div className="flex flex-wrap items-center gap-1">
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
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? 'border-[#166534] dark:border-emerald-500 bg-[#166534] dark:bg-emerald-600 text-white'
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
                placeholder="Search all 45 lists…"
                className="w-full rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-8 pr-7 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#166534] dark:focus:border-emerald-500 focus:outline-none"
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

          {/* Body: Global Search Results OR Focused Tab View */}
          {isSearching ? (
            searchMatches.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  No puzzles match &ldquo;{searchQuery}&rdquo;.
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
              <div className="max-h-[340px] overflow-y-auto pr-0.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {searchMatches.map((p) => {
                  const accent =
                    p.teamCode && TEAMS[p.teamCode]
                      ? TEAMS[p.teamCode].primaryColor
                      : p.category === 'country'
                      ? '#1D4ED8'
                      : '#B45309';
                  return renderPlayCard(p, accent);
                })}
              </div>
            )
          ) : activeTab === 'all-time' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {allTimePuzzles.map((p) => renderPlayCard(p, '#B45309'))}
            </div>
          ) : activeTab === 'country' ? (
            <div className="space-y-3">
              {/* 3x3 Country Picker Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {countryGroups.map((group) => {
                  const isActive = activeCountryGroup?.country === group.country;
                  const done = group.puzzles.filter((p) => progress?.[p.id]?.completed).length;
                  return (
                    <button
                      key={group.country}
                      type="button"
                      onClick={() => setSelectedCountry(group.country)}
                      className={`card-sheen flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                        isActive
                          ? 'border-[#1D4ED8] dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/35 shadow-xs'
                          : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC]/60 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {group.flag && <span className="text-sm shrink-0">{group.flag}</span>}
                        <span
                          className={`text-xs font-bold truncate ${
                            isActive
                              ? 'text-[#1E3A8A] dark:text-sky-200'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {group.country}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {done}/{group.puzzles.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Country's 2 Puzzles */}
              {activeCountryGroup && (
                <div className="pt-2.5 border-t border-[#E7E4DC] dark:border-[#242933] space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {activeCountryGroup.flag && <span>{activeCountryGroup.flag}</span>}
                    <span>{activeCountryGroup.country} — Select a Top-10</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeCountryGroup.puzzles.map((p) =>
                      renderPlayCard(p, '#1D4ED8', getShortLabel(p.title))
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* 5x2 Franchise Picker Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {franchiseGroups.map((group) => {
                  const isActive = activeFranchiseGroup?.teamCode === group.teamCode;
                  const accent = group.team?.primaryColor || '#334155';
                  const isLight = LIGHT_BG_TEAMS.has(group.teamCode);
                  const done = group.puzzles.filter((p) => progress?.[p.id]?.completed).length;

                  return (
                    <button
                      key={group.teamCode}
                      type="button"
                      onClick={() => setSelectedTeam(group.teamCode)}
                      className={`card-sheen flex flex-col items-center justify-center gap-1 rounded-xl border p-2 transition cursor-pointer ${
                        isActive
                          ? 'bg-[#EFE9DC] dark:bg-[#1E242E] shadow-sm'
                          : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC]/50 dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                      style={
                        isActive
                          ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` }
                          : undefined
                      }
                    >
                      <span
                        className={`inline-flex h-6 min-w-[42px] items-center justify-center rounded px-1.5 font-display text-xs font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
                          isLight ? 'text-slate-950' : 'text-white'
                        }`}
                        style={{ backgroundColor: accent }}
                      >
                        {group.teamCode}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        {done}/{group.puzzles.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Franchise's 2 Puzzles */}
              {activeFranchiseGroup && (
                <div className="pt-2.5 border-t border-[#E7E4DC] dark:border-[#242933] space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-5 items-center justify-center rounded px-1.5 font-display text-[10px] font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
                        LIGHT_BG_TEAMS.has(activeFranchiseGroup.teamCode)
                          ? 'text-slate-950'
                          : 'text-white'
                      }`}
                      style={{ backgroundColor: activeFranchiseGroup.team?.primaryColor || '#334155' }}
                    >
                      {activeFranchiseGroup.teamCode}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {activeFranchiseGroup.team?.name || activeFranchiseGroup.teamCode} — Select a Top-10
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeFranchiseGroup.puzzles.map((p) =>
                      renderPlayCard(
                        p,
                        activeFranchiseGroup.team?.primaryColor || '#334155',
                        getShortLabel(p.title)
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: How to Play + Your Progress */}
        <div className="space-y-3">
          <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-2 shadow-sm">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              How to Play (3 Wickets)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
              <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#B45309] dark:text-amber-400">
                  1. Pick a Top-10
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Choose from <strong className="text-slate-800 dark:text-slate-200">{puzzles.length} ranked lists</strong> across All-Time, Countries &amp; Franchises.
                </p>
              </div>
              <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#B91C1C] dark:text-red-400">
                  2. 3 Wickets
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Name all 10 ranked players before losing <strong className="text-slate-800 dark:text-slate-200">3 wickets</strong>. Duplicates are free.
                </p>
              </div>
              <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-2.5 space-y-0.5">
                <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
                  3. Wicket Hints
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-snug">
                  Wicket 1 reveals <strong className="text-slate-800 dark:text-slate-200">Country/Era &amp; stats</strong>; Wicket 2 adds franchise years.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 space-y-2.5 shadow-sm">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Progress
            </h2>
            <div className="space-y-2">
              {[
                { id: 'all-time', label: 'All-Time', barClass: 'bg-[#B45309] dark:bg-amber-400' },
                { id: 'country', label: 'Countries', barClass: 'bg-[#1D4ED8] dark:bg-sky-400' },
                { id: 'franchise', label: 'Franchises', barClass: 'bg-[#166534] dark:bg-emerald-400' },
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
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-sm transition cursor-pointer"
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
