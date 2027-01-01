import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Lock,
  RefreshCw,
  Search,
  Share2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import ConfirmGiveUpButton from '../ConfirmGiveUpButton.jsx';
import { buildCareerPathShareText, copyTextToClipboard } from '../../utils/shareUtils.js';
import { TEAMS } from '../../data/teams.js';
import { searchPlayers } from '../../utils/search.js';
import {
  applyCareerPathGuess,
  createInitialCareerPathState,
  getCareerPathClues,
  getRandomCareerPathTarget,
  giveUpCareerPath,
  loadCareerPathStats,
  saveCareerPathStats,
} from '../../utils/careerPathEngine.js';
import CareerPathSetup from './CareerPathSetup.jsx';

const LIGHT_BG_TEAMS = new Set(['CSK']);

export default function CareerPathGame({ players, onBackToHub }) {
  const playerById = useMemo(() => {
    const map = new Map();
    for (const p of players) map.set(p.id, p);
    return map;
  }, [players]);

  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing'
  const [poolMode, setPoolMode] = useState('superstars');
  const [stats, setStats] = useState(() => loadCareerPathStats());
  const [seenIds, setSeenIds] = useState(() => new Set());
  const [state, setState] = useState(() =>
    createInitialCareerPathState(getRandomCareerPathTarget(players, 'superstars'))
  );

  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [shakeInput, setShakeInput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const inputRef = useRef(null);
  const toastRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  const searchResults = useMemo(() => searchPlayers(query, players, 10), [query, players]);
  const wrongIds = useMemo(
    () => new Set(state.wrongGuesses.map((p) => p.id)),
    [state.wrongGuesses]
  );

  const recordOutcome = useCallback((won) => {
    setStats((prev) => {
      const nextStreak = won ? prev.currentStreak + 1 : 0;
      const updated = {
        totalSolved: prev.totalSolved + (won ? 1 : 0),
        totalPlayed: prev.totalPlayed + 1,
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
      saveCareerPathStats(updated);
      return updated;
    });
  }, []);

  const startRound = useCallback(
    (nextPoolMode = poolMode) => {
      setPoolMode(nextPoolMode);
      const nextTarget = getRandomCareerPathTarget(players, nextPoolMode, seenIds);
      setSeenIds((prev) => new Set(prev).add(nextTarget.id));
      setState(createInitialCareerPathState(nextTarget));
      setQuery('');
      setDropdownOpen(false);
      setActiveIndex(0);
      setToast(null);
      setPhase('playing');
      setTimeout(() => inputRef.current?.focus(), 50);
    },
    [players, poolMode, seenIds]
  );

  const submitPlayer = (playerId) => {
    if (state.status !== 'playing') return;
    const player = playerById.get(playerId);
    if (!player) return;

    const res = applyCareerPathGuess(state, player);
    setQuery('');
    setDropdownOpen(false);
    setActiveIndex(0);

    if (res.outcome === 'duplicate') {
      showToast(`${player.name} was already guessed.`, 'info');
      return;
    }

    setState(res.state);
    if (res.outcome === 'correct') {
      recordOutcome(true);
    } else if (res.outcome === 'wrong') {
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 380);
      if (res.state.livesLeft === 2) {
        showToast('Wrong! Clue unlocked: Stint years revealed!', 'error');
      } else if (res.state.livesLeft === 1) {
        showToast('Wrong! Final wicket: Country & Role revealed!', 'error');
      } else {
        showToast(`Out! It was ${state.target.name}.`, 'error');
        recordOutcome(false);
      }
    }
  };

  const handleGiveUp = () => {
    if (state.status !== 'playing') return;
    setState((prev) => giveUpCareerPath(prev));
    recordOutcome(false);
  };

  useEffect(() => {
    const handleSlash = (e) => {
      if (e.key !== '/' || !state || state.status !== 'playing') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', handleSlash);
    return () => window.removeEventListener('keydown', handleSlash);
  }, [state]);

  if (phase === 'setup') {
    return (
      <CareerPathSetup
        poolMode={poolMode}
        onPoolModeChange={setPoolMode}
        stats={stats}
        onStart={() => startRound(poolMode)}
        onBackToHub={onBackToHub}
      />
    );
  }

  const clues = getCareerPathClues(state);
  const isFinished = state.status !== 'playing';
  const isWon = state.status === 'won';
  const target = state.target;

  const awardLabels = [];
  if (target.awards?.orangeCap?.length) {
    awardLabels.push(`Orange Cap (${target.awards.orangeCap.join(', ')})`);
  }
  if (target.awards?.purpleCap?.length) {
    awardLabels.push(`Purple Cap (${target.awards.purpleCap.join(', ')})`);
  }
  if (target.awards?.mvp?.length) {
    awardLabels.push(`MVP (${target.awards.mvp.join(', ')})`);
  }

  return (
    <div className="mx-auto w-full max-w-2xl py-2 sm:py-4 space-y-3.5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] p-0.5">
            {[
              { id: 'superstars', label: 'Superstars', active: 'bg-[#166534] dark:bg-emerald-600 text-white' },
              { id: 'standard', label: 'Stars', active: 'bg-[#0284C7] dark:bg-sky-600 text-white' },
              { id: 'hard', label: 'Hard', active: 'bg-[#B91C1C] dark:bg-red-600 text-white' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => startRound(opt.id)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                  poolMode === opt.id
                    ? opt.active
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {!isFinished && (
            <ConfirmGiveUpButton onConfirm={handleGiveUp} />
          )}
          <button
            type="button"
            onClick={() => startRound(poolMode)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New
          </button>
        </div>
      </div>

      {/* Main Header & Search Card (NO overflow-hidden so dropdown never clips!) */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-sm">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-3 text-white border-b-2 border-[#C4A26F]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
          }}
        >
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-none text-white">
              IPL <span className="italic font-medium text-rose-300">Career Path</span>
            </h1>
            <p className="mt-1 text-xs text-emerald-100/90">
              Identify the cricketer from their chronological IPL franchise journey.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Streak
              </div>
              <div className="font-mono text-xl font-bold leading-none tabular-nums">
                {stats.currentStreak}
              </div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Wickets
              </div>
              <div className="mt-0.5 flex items-center gap-1" aria-label={`${state.livesLeft} wickets left`}>
                {Array.from({ length: state.maxLives }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3 w-3 rounded-full border border-white/30 transition ${
                      i < state.livesLeft ? 'bg-red-500 shadow-xs' : 'bg-black/30 opacity-40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Search Input OR Post-Game Reveal */}
        {!isFinished ? (
          <div className="p-3.5 sm:p-4 space-y-2.5">
            <div className={`relative ${shakeInput ? 'animate-shake' : ''}`}>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setDropdownOpen(true);
                  setActiveIndex(0);
                }}
                onFocus={() => setDropdownOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setDropdownOpen(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev + 1) % Math.max(1, searchResults.length));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex(
                      (prev) => (prev - 1 + Math.max(1, searchResults.length)) % Math.max(1, searchResults.length)
                    );
                  } else if (e.key === 'Enter' && dropdownOpen && searchResults.length > 0) {
                    e.preventDefault();
                    const chosen = searchResults[activeIndex];
                    if (chosen && !wrongIds.has(chosen.id)) {
                      submitPlayer(chosen.id);
                    } else {
                      const firstOpen = searchResults.find((r) => !wrongIds.has(r.id));
                      if (firstOpen) submitPlayer(firstOpen.id);
                    }
                  }
                }}
                placeholder="Type an IPL cricketer's name..."
                className="w-full rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-10 pr-8 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#E11D48] dark:focus:border-rose-500 focus:outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {dropdownOpen && query.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] shadow-xl z-30 divide-y divide-[#F0EFEA] dark:divide-[#242933]">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      No matching cricketers found.
                    </div>
                  ) : (
                    searchResults.map((item, idx) => {
                      const isUsed = wrongIds.has(item.id);
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={isUsed}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => submitPlayer(item.id)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-sm transition ${
                            isUsed
                              ? 'opacity-40 cursor-not-allowed text-slate-400'
                              : isActive
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-slate-900 dark:text-white cursor-pointer'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1E232B] cursor-pointer'
                          }`}
                        >
                          <span className="font-medium">{item.name}</span>
                          {isUsed && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Wrong
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {state.wrongGuesses.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {state.wrongGuesses.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:text-red-300"
                  >
                    <XCircle className="h-3 w-3" />
                    {p.name}
                  </span>
                ))}
              </div>
            )}

            {toast && (
              <div
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  toast.tone === 'error'
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60'
                    : 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60'
                }`}
              >
                {toast.message}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                    isWon
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {isWon ? <Trophy className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {isWon ? 'Correct!' : 'The player was'}
                </div>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {target.name}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">{clues.country}</span>
                  <span>·</span>
                  <span>{clues.role}</span>
                  <span>·</span>
                  <span>{target.matches}M</span>
                  <span>·</span>
                  <span>{target.stats?.runs ?? 0}R</span>
                  <span>·</span>
                  <span>{target.stats?.wickets ?? 0}W</span>
                </div>
                {awardLabels.length > 0 && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span>{awardLabels.join(' · ')}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyTextToClipboard(
                      buildCareerPathShareText({
                        state,
                        difficulty: poolMode,
                        streak: stats?.currentStreak || 0,
                      })
                    );
                    if (ok) {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 hover:bg-[#EFE9DC] dark:hover:bg-white/10 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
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
                  onClick={() => startRound(poolMode)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D48] dark:bg-rose-600 hover:bg-[#BE123C] dark:hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Next Player
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Final Wicket Clue Banner */}
      {!isFinished && clues.showCountryAndRole && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Final Wicket Clue
          </span>
          <span className="font-display text-base font-extrabold text-amber-950 dark:text-amber-200">
            {clues.country} · {clues.role}
          </span>
        </div>
      )}

      {/* Chronological Franchise Timeline */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          <span>Career Path ({state.stints.length} Stints)</span>
          {!clues.showYears && (
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Lock className="h-3 w-3" />
              Years unlock after Wicket 1
            </span>
          )}
        </div>

        <div className="relative pl-6 space-y-2.5">
          {/* Vertical timeline connector */}
          <div
            className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-[#D8D5CC] dark:bg-[#2A303A]"
            aria-hidden="true"
          />

          {state.stints.map((stint, idx) => {
            const team = TEAMS[stint.teamCode];
            const isLightBg = LIGHT_BG_TEAMS.has(stint.teamCode);
            const tStat = target.teamStats?.[stint.teamCode];

            return (
              <div
                key={`${stint.teamCode}-${stint.startYear}-${idx}`}
                className="relative flex items-center justify-between gap-3 rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 px-3 py-2.5"
              >
                {/* Connector dot */}
                <span
                  className="absolute -left-[18px] h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#171B21]"
                  style={{ backgroundColor: team?.primaryColor || '#64748B' }}
                  aria-hidden="true"
                />

                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-12 shrink-0 items-center justify-center rounded-lg font-sans text-[11px] font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
                      isLightBg ? 'text-slate-950' : 'text-white'
                    }`}
                    style={{ backgroundColor: team?.primaryColor || '#334155' }}
                  >
                    {stint.teamCode}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {team?.name || stint.teamCode}
                    </div>
                    {isFinished && tStat && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {tStat.runs} runs · {tStat.wickets} wkts for {stint.teamCode}
                      </div>
                    )}
                  </div>
                </div>

                {clues.showYears ? (
                  <span className="shrink-0 rounded-md border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums text-amber-900 dark:text-amber-300">
                    {stint.yearLabel}
                  </span>
                ) : (
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Lock className="h-2.5 w-2.5" />
                    ????
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
