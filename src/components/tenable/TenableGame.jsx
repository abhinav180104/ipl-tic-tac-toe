import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Check, ChevronRight, RotateCcw, Search, Share2, Trophy, X, XCircle } from 'lucide-react';
import ConfirmGiveUpButton from '../ConfirmGiveUpButton.jsx';
import { buildTenableShareText, copyTextToClipboard } from '../../utils/shareUtils.js';
import { searchPlayers } from '../../utils/search.js';
import {
  TENABLE_PUZZLES,
  createInitialTenableState,
  applyTenableGuess,
  giveUpTenable,
  loadTenableProgress,
  saveTenableProgress,
} from '../../utils/tenableEngine.js';
import TenableList from './TenableList.jsx';
import TenableTower from './TenableTower.jsx';

export default function TenableGame({ players, onBackToHub }) {
  const [selectedPuzzle, setSelectedPuzzle] = useState(null);
  const [state, setState] = useState(null);
  const [progress, setProgress] = useState(() => loadTenableProgress());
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
  }, [selectedPuzzle]);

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

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  const recordResult = useCallback((nextState) => {
    if (nextState.status !== 'won' && nextState.status !== 'lost') return;
    const pid = nextState.puzzle.id;
    const score = nextState.foundIds.length;
    setProgress((prev) => {
      const curr = prev[pid] || { completed: false, bestScore: 0, attempts: 0 };
      const updated = {
        ...prev,
        [pid]: {
          completed: curr.completed || nextState.status === 'won',
          bestScore: Math.max(curr.bestScore, score),
          attempts: curr.attempts + 1,
        },
      };
      saveTenableProgress(updated);
      return updated;
    });
  }, []);

  const startPuzzle = useCallback(
    (puzzle) => {
      setSelectedPuzzle(puzzle);
      setState(createInitialTenableState(puzzle, players));
      setQuery('');
      setActiveIndex(0);
      setDropdownOpen(false);
      setLastFoundId(null);
      setToast(null);
      setTimeout(() => inputRef.current?.focus(), 50);
    },
    [players]
  );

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

  const handleNextPuzzle = () => {
    const idx = TENABLE_PUZZLES.findIndex((p) => p.id === selectedPuzzle?.id);
    for (let step = 1; step <= TENABLE_PUZZLES.length; step++) {
      const candidate = TENABLE_PUZZLES[(idx + step) % TENABLE_PUZZLES.length];
      if (!progress?.[candidate.id]?.completed) {
        startPuzzle(candidate);
        return;
      }
    }
    const next = TENABLE_PUZZLES[(idx + 1) % TENABLE_PUZZLES.length];
    if (next) startPuzzle(next);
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

    const res = applyTenableGuess(state, player);
    setQuery('');
    setDropdownOpen(false);

    if (res.outcome === 'duplicate') {
      showToast(`${player.name} already guessed`, 'info');
      inputRef.current?.focus();
      return;
    }

    if (res.outcome === 'correct') {
      setState(res.state);
      setLastFoundId(player.id);
      showToast(`#${res.rank} ${player.name} (${res.value.toLocaleString()})`, 'success');
      if (res.state.status !== 'playing') recordResult(res.state);
      else inputRef.current?.focus();
    } else if (res.outcome === 'wrong') {
      setState(res.state);
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 380);
      if (res.state.status === 'playing' && res.state.livesLeft === 2) {
        const hintLabel =
          selectedPuzzle.category === 'country' ? 'IPL Era & stats' : 'Country & stats';
        showToast(`${player.name} is not in Top 10! Hint unlocked: ${hintLabel} revealed.`, 'error');
      } else if (res.state.status === 'playing' && res.state.livesLeft === 1) {
        showToast(`${player.name} is not in Top 10! Final wicket: extra clue unlocked!`, 'error');
      } else {
        showToast(`${player.name} is not in the Top 10!`, 'error');
      }
      if (res.state.status !== 'playing') recordResult(res.state);
      else inputRef.current?.focus();
    }
  };

  const handleGiveUp = () => {
    if (!state || state.status !== 'playing') return;
    const next = giveUpTenable(state);
    setState(next);
    recordResult(next);
  };

  if (!selectedPuzzle || !state) {
    return (
      <TenableList
        puzzles={TENABLE_PUZZLES}
        progress={progress}
        onSelectPuzzle={startPuzzle}
        onBackToHub={onBackToHub}
      />
    );
  }

  const isFinished = state.status !== 'playing';
  const isWon = state.status === 'won';

  return (
    <div className="mx-auto w-full max-w-4xl py-1 sm:py-2 space-y-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedPuzzle(null)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {!isFinished && (
          <ConfirmGiveUpButton onConfirm={handleGiveUp} />
        )}
      </div>

      {/* Side-by-side PC layout: Controls on left, 10-Rung Tower on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
      <div className="space-y-3">
      {/* Puzzle Header & 3 Wickets */}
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
              {selectedPuzzle.title}
            </h1>
            <p className="mt-1 text-xs text-emerald-100/90">
              {selectedPuzzle.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Found
              </div>
              <div className="font-display text-xl font-extrabold leading-none tabular-nums">
                {state.foundIds.length} / 10
              </div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Wickets
              </div>
              <div className="mt-0.5 flex items-center gap-1" aria-label={`${state.livesLeft} lives left`}>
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

        {/* Search Input (when playing) OR Post-Game Summary */}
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
                placeholder="Type an IPL cricketer's name..."
                className="w-full rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-10 pr-8 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#166534] dark:focus:border-emerald-500 focus:outline-none"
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
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-slate-900 dark:text-white cursor-pointer'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1E232B] cursor-pointer'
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

            {state.missedPlayers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                  Missed:
                </span>
                {state.missedPlayers.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-md border border-red-300/60 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 text-[11px] font-semibold text-red-700 dark:text-red-300"
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                  {isWon ? '10/10 Tenable!' : `All Out — ${state.foundIds.length}/10`}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {isWon
                    ? `Completed with ${state.livesLeft} wicket${state.livesLeft === 1 ? '' : 's'} in hand.`
                    : 'Missed answers are highlighted in red below.'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyTextToClipboard(buildTenableShareText({ state }));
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
                onClick={() => startPuzzle(selectedPuzzle)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1F252E] px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={handleNextPuzzle}
                className="inline-flex items-center gap-1 rounded-lg bg-[#166534] hover:bg-[#14532D] dark:bg-emerald-600 dark:hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <span>Next Puzzle</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Inline Toast */}
      {toast && (
        <div
          className={`rounded-xl border px-3.5 py-2 text-center text-xs font-bold ${
            toast.tone === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-[#166534] dark:text-emerald-300'
              : toast.tone === 'error'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] text-slate-700 dark:text-slate-200'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Active Hint Tier Banner */}
      {!isFinished && state.maxLives - state.livesLeft > 0 && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/35 px-3.5 py-2 text-center text-xs font-semibold text-amber-900 dark:text-amber-300">
          {state.maxLives - state.livesLeft === 1
            ? selectedPuzzle.category === 'country'
              ? 'Hint 1 Active: Showing IPL Era & stat values on remaining slots.'
              : 'Hint 1 Active: Showing Country & stat values on remaining slots.'
            : selectedPuzzle.category === 'country'
            ? 'Final Wicket Hint: Showing IPL Era, 1 franchise & stat values.'
            : selectedPuzzle.category === 'franchise'
            ? `Final Wicket Hint: Showing Country, ${selectedPuzzle.teamCode} years & stat values.`
            : 'Final Wicket Hint: Showing Country, IPL Era & stat values.'}
        </div>
      )}

      {/* 10-Rung Tenable Tower */}
      </div>
      <TenableTower
        answers={state.answers}
        foundIds={state.foundIds}
        statLabel={selectedPuzzle.statLabel}
        status={state.status}
        lastFoundId={lastFoundId}
        puzzleCategory={selectedPuzzle.category}
        wicketsLost={state.maxLives - state.livesLeft}
        teamCode={selectedPuzzle.teamCode}
      />
      </div>
    </div>
  );
}
