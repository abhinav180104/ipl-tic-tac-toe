import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  RotateCcw,
  Search,
  Share2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import ConfirmGiveUpButton from '../ConfirmGiveUpButton.jsx';
import { buildMissingXiShareText, copyTextToClipboard } from '../../utils/shareUtils.js';
import missingXiMatches from '../../data/missingXiMatches.json';
import { searchPlayers } from '../../utils/search.js';
import {
  applyMissingXiGuess,
  createInitialMissingXiState,
  giveUpMissingXi,
  loadMissingXiProgress,
  saveMissingXiProgress,
} from '../../utils/missingXiEngine.js';
import MissingXiList from './MissingXiList.jsx';
import MissingXiSheet from './MissingXiSheet.jsx';

export default function MissingXiGame({ players, onBackToHub }) {
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [state, setState] = useState(null);
  const [progress, setProgress] = useState(() => loadMissingXiProgress());
  const [mobileTeamTab, setMobileTeamTab] = useState(0); // 0 or 1 on < lg
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [lastFoundId, setLastFoundId] = useState(null);
  const [shakeInput, setShakeInput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const inputRef = useRef(null);
  const toastRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedMatch]);

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  const playerById = useMemo(() => {
    const map = new Map();
    for (const p of players) map.set(p.id, p);
    return map;
  }, [players]);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const recordResult = useCallback((nextState) => {
    if (nextState.status !== 'won' && nextState.status !== 'lost') return;
    const mid = nextState.match.id;
    const score = nextState.foundIds.length;
    setProgress((prev) => {
      const curr = prev[mid] || { completed: false, bestScore: 0, attempts: 0 };
      const updated = {
        ...prev,
        [mid]: {
          completed: curr.completed || nextState.status === 'won',
          bestScore: Math.max(curr.bestScore, score),
          attempts: curr.attempts + 1,
        },
      };
      saveMissingXiProgress(updated);
      return updated;
    });
  }, []);

  const startMatch = useCallback((match) => {
    setSelectedMatch(match);
    setState(createInitialMissingXiState(match));
    setMobileTeamTab(0);
    setQuery('');
    setActiveIndex(0);
    setDropdownOpen(false);
    setLastFoundId(null);
    setCopied(false);
    setToast(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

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

  const handleNextMatch = () => {
    const idx = missingXiMatches.findIndex((m) => m.id === selectedMatch?.id);
    for (let step = 1; step <= missingXiMatches.length; step++) {
      const candidate = missingXiMatches[(idx + step) % missingXiMatches.length];
      if (!progress?.[candidate.id]?.completed) {
        startMatch(candidate);
        return;
      }
    }
    const next = missingXiMatches[(idx + 1) % missingXiMatches.length];
    if (next) startMatch(next);
  };

  const results = useMemo(() => searchPlayers(query, players, 10), [query, players]);

  const guessedIds = useMemo(() => {
    if (!state) return new Set();
    return new Set([
      ...state.foundIds,
      ...state.missedPlayers.map((p) => p.id),
    ]);
  }, [state]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  const submitPlayer = (playerId) => {
    if (!state || state.status !== 'playing') return;
    const player = playerById.get(playerId);
    if (!player) return;

    const res = applyMissingXiGuess(state, player);
    setQuery('');
    setDropdownOpen(false);

    if (res.outcome === 'duplicate') {
      showToast(`${player.name} already guessed`, 'info');
      inputRef.current?.focus();
      return;
    }

    setState(res.state);
    if (res.state.status === 'playing') {
      inputRef.current?.focus();
    }
    if (res.outcome === 'correct') {
      setLastFoundId(player.id);
      const tIdx = state.teams.findIndex((t) => t.code === res.teamCode);
      if (tIdx !== -1) setMobileTeamTab(tIdx);
      showToast(`${res.teamCode} #${res.slot.pos} · ${player.name} (${res.slot.statLine})`, 'success');
      if (res.state.status !== 'playing') recordResult(res.state);
    } else if (res.outcome === 'wrong') {
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 380);
      if (res.state.status === 'playing' && res.state.livesLeft === 2) {
        showToast(`${player.name} didn't play! Country hints unlocked.`, 'error');
      } else {
        showToast(`${player.name} was not in either XI!`, 'error');
      }
      if (res.state.status !== 'playing') recordResult(res.state);
    }
  };

  const handleGiveUp = () => {
    if (!state || state.status !== 'playing') return;
    const next = giveUpMissingXi(state);
    setState(next);
    recordResult(next);
  };

  if (!selectedMatch || !state) {
    return (
      <MissingXiList
        matches={missingXiMatches}
        progress={progress}
        onSelectMatch={startMatch}
        onBackToHub={onBackToHub}
      />
    );
  }

  const { match, teams } = state;
  const isFinished = state.status !== 'playing';
  const isWon = state.status === 'won';
  const wicketsLost = state.maxLives - state.livesLeft;
  const foundSet = new Set(state.foundIds);

  return (
    <div className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedMatch(null)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {!isFinished && (
          <ConfirmGiveUpButton onConfirm={handleGiveUp} />
        )}
      </div>

      {/* Unified Match Header + Search Bar */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-sm">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-2.5 sm:py-3 text-white border-b-2 border-[#C4A26F]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
          }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight leading-none text-white">
                {teams[0].code} vs {teams[1].code}
              </h1>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200/90">
                {match.season} · {match.stage}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-emerald-100/90 hidden sm:block">
              {match.headline}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-200">
                Found
              </div>
              <div className="font-display text-xl font-extrabold leading-none tabular-nums">
                {state.foundIds.length} / 22
              </div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-200">
                Wickets
              </div>
              <div className="mt-1 flex items-center gap-1" aria-label={`${state.livesLeft} wickets left`}>
                {Array.from({ length: state.maxLives }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full border border-white/30 transition ${
                      i < state.livesLeft ? 'bg-red-500 shadow-xs' : 'bg-black/30 opacity-40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {!isFinished ? (
          <div className="p-3 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className={`relative flex-1 ${shakeInput ? 'animate-shake' : ''}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onFocus={() => setDropdownOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setDropdownOpen(false);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveIndex((prev) => (prev + 1) % Math.max(1, results.length));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveIndex((prev) => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
                    } else if (e.key === 'Enter' && dropdownOpen && results.length > 0) {
                      e.preventDefault();
                      const chosen = results[activeIndex];
                      if (chosen && !guessedIds.has(chosen.id)) {
                        submitPlayer(chosen.id);
                      } else {
                        const firstOpen = results.find((r) => !guessedIds.has(r.id));
                        if (firstOpen) submitPlayer(firstOpen.id);
                      }
                    }
                  }}
                  placeholder={`Guess any player from ${teams[0].code} or ${teams[1].code}…`}
                  className="w-full rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-9 pr-8 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#4338CA] dark:focus:border-indigo-500 focus:outline-none"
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
                    {results.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        No matching cricketers found.
                      </div>
                    ) : (
                      results.map((item, idx) => {
                        const isUsed = guessedIds.has(item.id);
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
                                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-slate-900 dark:text-white cursor-pointer'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-[#EFE9DC]/60 dark:hover:bg-[#1E232B] cursor-pointer'
                            }`}
                          >
                            <span className="font-medium">{item.name}</span>
                            {isUsed && (
                              <span className="rounded bg-slate-200 dark:bg-[#2A303A] px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                                Guessed
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {toast && (
                <div
                  className={`shrink-0 rounded-lg border px-3 py-2 text-center text-xs font-bold ${
                    toast.tone === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-[#166534] dark:text-emerald-300'
                      : toast.tone === 'error'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {toast.message}
                </div>
              )}
            </div>

            {(state.missedPlayers.length > 0 || wicketsLost >= 3) && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                {state.missedPlayers.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Missed:
                    </span>
                    {state.missedPlayers.map((p) => (
                      <span
                        key={p.id}
                        className="rounded-md border border-red-300/60 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-red-700 dark:text-red-300"
                      >
                        {p.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span />
                )}

                {wicketsLost >= 3 && (
                  <span className="rounded-md border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/35 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-300">
                    Country hints unlocked
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  isWon ? 'bg-amber-400 text-slate-950' : 'bg-[#B91C1C] text-white'
                }`}
              >
                {isWon ? <Trophy className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              </div>
              <div>
                <div className="font-display text-xl font-semibold tracking-tight leading-none text-slate-900 dark:text-white">
                  {isWon ? '22/22 Complete!' : `All Out — ${state.foundIds.length}/22`}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {match.result} · {isWon ? `${state.livesLeft} wickets left.` : 'Missed players revealed in red.'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyTextToClipboard(buildMissingXiShareText({ state }));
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
                onClick={() => startMatch(match)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1F252E] px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={handleNextMatch}
                className="inline-flex items-center gap-1 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <span>Next Match</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Team Switcher (< lg) */}
      <div className="grid grid-cols-2 gap-1.5 lg:hidden">
        {teams.map((t, idx) => {
          const count = t.xi.filter((s) => foundSet.has(s.id)).length;
          const active = mobileTeamTab === idx;
          return (
            <button
              key={t.code}
              type="button"
              onClick={() => setMobileTeamTab(idx)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-[#4338CA] dark:border-indigo-500 bg-[#4338CA] dark:bg-indigo-600 text-white'
                  : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t.code} ({count}/11)
            </button>
          );
        })}
      </div>

      {/* Both 11-Row Lineup Sheets: side-by-side on PC (lg+), tabbed on mobile (< lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-start">
        {teams.map((t, idx) => (
          <div
            key={t.code}
            className={mobileTeamTab === idx ? 'block' : 'hidden lg:block'}
          >
            <MissingXiSheet
              team={t}
              foundIds={state.foundIds}
              status={state.status}
              lastFoundId={lastFoundId}
              wicketsLost={wicketsLost}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
