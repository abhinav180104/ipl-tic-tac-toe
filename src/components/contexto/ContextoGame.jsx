import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Flag,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import ConfirmGiveUpButton from '../ConfirmGiveUpButton.jsx';
import { searchPlayers } from '../../utils/search.js';
import {
  buildRankingsForTarget,
  buildShareText,
  formatRoleLabel,
  getNextHintPlayerId,
  getRandomTarget,
  getRankTier,
  inferPlayerRole,
  loadContextoStats,
  saveContextoStats,
} from '../../utils/contextoEngine.js';
import ContextoSetup from './ContextoSetup.jsx';

function getTierStyles(tierKey) {
  switch (tierKey) {
    case 'found':
      return {
        bar: 'bg-emerald-500 dark:bg-emerald-400',
        badge: 'bg-emerald-600 text-white',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-400 dark:border-emerald-600',
      };
    case 'scorching':
      return {
        bar: 'bg-emerald-500/90 dark:bg-emerald-500',
        badge: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-800/70',
      };
    case 'hot':
      return {
        bar: 'bg-teal-500 dark:bg-teal-400',
        badge: 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-300 dark:border-teal-800',
        text: 'text-teal-700 dark:text-teal-300',
        border: 'border-teal-200 dark:border-teal-800/70',
      };
    case 'warm':
      return {
        bar: 'bg-amber-400 dark:bg-amber-500',
        badge: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800/70',
      };
    case 'cool':
      return {
        bar: 'bg-orange-400 dark:bg-orange-500',
        badge: 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-800',
        text: 'text-orange-700 dark:text-orange-300',
        border: 'border-orange-200 dark:border-orange-800/70',
      };
    default:
      return {
        bar: 'bg-rose-400 dark:bg-rose-500/80',
        badge: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-[#E7E4DC] dark:border-[#2A303A]',
      };
  }
}

export default function ContextoGame({ players, onBackToHub }) {
  const playerById = useMemo(() => {
    const map = new Map();
    for (const p of players) map.set(p.id, p);
    return map;
  }, [players]);

  const [phase, setPhase] = useState('setup'); // 'setup' | 'playing'
  const [poolMode, setPoolMode] = useState('superstars'); // 'superstars' | 'standard' | 'hard'
  const [target, setTarget] = useState(() => getRandomTarget(players, 'superstars'));
  const [seenIds, setSeenIds] = useState(() => new Set([target.id]));
  const [stats, setStats] = useState(() => loadContextoStats());
  const [showRules, setShowRules] = useState(false);
  const [guesses, setGuesses] = useState([]); // [{ playerId, name, rank, isHint }]
  const [latestGuessId, setLatestGuessId] = useState(null);
  const [status, setStatus] = useState('playing'); // 'playing' | 'won' | 'gave_up'

  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showTop15, setShowTop15] = useState(true);

  const inputRef = useRef(null);
  const toastRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const rankings = useMemo(() => buildRankingsForTarget(target, players), [target, players]);

  const guessedIds = useMemo(() => new Set(guesses.map((g) => g.playerId)), [guesses]);
  const hintCount = useMemo(() => guesses.filter((g) => g.isHint).length, [guesses]);
  const bestRank = useMemo(() => {
    if (guesses.length === 0) return null;
    return Math.min(...guesses.map((g) => g.rank));
  }, [guesses]);

  const sortedGuesses = useMemo(
    () => [...guesses].sort((a, b) => a.rank - b.rank),
    [guesses]
  );

  const latestGuess = useMemo(
    () => guesses.find((g) => g.playerId === latestGuessId) || null,
    [guesses, latestGuessId]
  );

  const searchResults = useMemo(() => searchPlayers(query, players, 10), [query, players]);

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

  const recordWin = useCallback((guessCount) => {
    setStats((prev) => {
      const updated = {
        ...prev,
        totalWins: prev.totalWins + 1,
        bestGuesses:
          prev.bestGuesses === null ? guessCount : Math.min(prev.bestGuesses, guessCount),
      };
      saveContextoStats(updated);
      return updated;
    });
  }, []);

  const resetRound = useCallback((nextTarget) => {
    setTarget(nextTarget);
    setGuesses([]);
    setLatestGuessId(null);
    setStatus('playing');
    setQuery('');
    setDropdownOpen(false);
    setActiveIndex(0);
    setCopied(false);
    setShowTop15(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const handleNewPlayer = (nextPoolMode = poolMode) => {
    setPoolMode(nextPoolMode);
    const next = getRandomTarget(players, nextPoolMode, seenIds);
    setSeenIds((prev) => new Set(prev).add(next.id));
    resetRound(next);
  };

  const handleStartFromSetup = () => {
    handleNewPlayer(poolMode);
    setPhase('playing');
  };

  const submitPlayer = (playerId) => {
    if (status !== 'playing') return;
    const player = playerById.get(playerId);
    if (!player) return;

    setQuery('');
    setDropdownOpen(false);
    setActiveIndex(0);

    if (guessedIds.has(playerId)) {
      const existing = guesses.find((g) => g.playerId === playerId);
      setLatestGuessId(playerId);
      showToast(`${player.name} was already guessed (#${existing?.rank}).`, 'info');
      return;
    }

    const rank = rankings.rankById.get(playerId);
    const entry = { playerId, name: player.name, rank, isHint: false };
    const nextGuesses = [...guesses, entry];
    setGuesses(nextGuesses);
    setLatestGuessId(playerId);

    if (rank === 1) {
      setStatus('won');
      recordWin(nextGuesses.length);
    } else {
      inputRef.current?.focus();
    }
  };

  const handleHint = () => {
    if (status !== 'playing') return;
    const hintId = getNextHintPlayerId(rankings, guessedIds, bestRank);
    if (!hintId) {
      showToast(
        bestRank === 2
          ? "You're already at #2 — so close to #1!"
          : 'No more hints available.',
        'info'
      );
      return;
    }
    const player = playerById.get(hintId);
    const rank = rankings.rankById.get(hintId);
    const entry = { playerId: hintId, name: player.name, rank, isHint: true };
    setGuesses((prev) => [...prev, entry]);
    setLatestGuessId(hintId);
    showToast(`Hint revealed: ${player.name} (#${rank})`, 'info');
  };

  const handleGiveUp = () => {
    if (status !== 'playing') return;
    setStatus('gave_up');
    setShowTop15(true);
  };

  useEffect(() => {
    const handleSlash = (e) => {
      if (e.key !== '/' || status !== 'playing') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', handleSlash);
    return () => window.removeEventListener('keydown', handleSlash);
  }, [status]);

  const handleCopyShare = async () => {
    const text = buildShareText({
      mode: 'unlimited',
      won: status === 'won',
      guessCount: guesses.length,
      hintCount,
      guesses,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not copy to clipboard.', 'error');
    }
  };

  const isFinished = status !== 'playing';
  const targetRole = formatRoleLabel(inferPlayerRole(target));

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

  if (phase === 'setup') {
    return (
      <ContextoSetup
        poolMode={poolMode}
        onPoolModeChange={setPoolMode}
        stats={stats}
        onStart={handleStartFromSetup}
        onBackToHub={onBackToHub}
      />
    );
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
            <button
              type="button"
              onClick={() => handleNewPlayer('superstars')}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                poolMode === 'superstars'
                  ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Superstars
            </button>
            <button
              type="button"
              onClick={() => handleNewPlayer('standard')}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                poolMode === 'standard'
                  ? 'bg-[#0284C7] dark:bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Stars
            </button>
            <button
              type="button"
              onClick={() => handleNewPlayer('hard')}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                poolMode === 'hard'
                  ? 'bg-[#B91C1C] dark:bg-red-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Hard
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showRules
                ? 'border-[#0284C7] bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] text-slate-700 dark:text-slate-200 hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E]'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Rules
          </button>
          <button
            type="button"
            onClick={() => handleNewPlayer(poolMode)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New
          </button>
        </div>
      </div>

      {/* Collapsible Inline Rules */}
      {showRules && (
        <div className="rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/70 dark:bg-sky-950/25 p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-2">
          <p>
            <strong className="text-slate-900 dark:text-white">Goal:</strong> Find the secret IPL cricketer (<strong className="text-emerald-700 dark:text-emerald-400">#1</strong>) with unlimited guesses. Lower ranks mean stronger similarity in <strong className="text-slate-900 dark:text-white">teammates (same team &amp; season)</strong>, franchises, era, country &amp; role.
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
            <span className="rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2 py-0.5">#2–15 Scorching</span>
            <span className="rounded bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 px-2 py-0.5">#16–50 Hot</span>
            <span className="rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5">#51–150 Warm</span>
            <span className="rounded bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 px-2 py-0.5">#151–350 Cool</span>
            <span className="rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 px-2 py-0.5">#351+ Cold</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            <strong>Hint:</strong> Reveals an unguessed player ranked halfway closer to #1 (<code className="font-mono">x/2</code> or <code className="font-mono">(x+1)/2</code>).
          </p>
        </div>
      )}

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
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-none text-white">
                IPL <span className="italic font-medium text-sky-300">Contexto</span>
              </h1>
              <span className="rounded-md bg-white/15 border border-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                {poolMode === 'superstars'
                  ? 'Superstars Pool'
                  : poolMode === 'hard'
                  ? 'Hard Pool'
                  : 'Stars Pool'}
              </span>
            </div>
            <p className="mt-1 text-xs text-emerald-100/90">
              Find the secret cricketer (#1). Lower rank means shared teammates, era, teams, country &amp; role.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Guesses
              </div>
              <div className="font-mono text-xl font-bold leading-none tabular-nums">
                {guesses.length}
              </div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Best
              </div>
              <div className="font-mono text-xl font-bold leading-none tabular-nums">
                {bestRank ? `#${bestRank}` : '—'}
              </div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Hints
              </div>
              <div className="font-mono text-xl font-bold leading-none tabular-nums">
                {hintCount}
              </div>
            </div>
          </div>
        </div>

        {/* Input Area OR Post-Game Reveal */}
        {!isFinished ? (
          <div className="p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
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
                      if (chosen && !guessedIds.has(chosen.id)) {
                        submitPlayer(chosen.id);
                      } else {
                        const firstOpen = searchResults.find((r) => !guessedIds.has(r.id));
                        submitPlayer((firstOpen || chosen).id);
                      }
                    }
                  }}
                  placeholder="Type any IPL cricketer's name..."
                  className="w-full rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] pl-10 pr-8 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0284C7] dark:focus:border-sky-500 focus:outline-none"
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
                        const isUsed = guessedIds.has(item.id);
                        const isActive = idx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => submitPlayer(item.id)}
                            onMouseEnter={() => setActiveIndex(idx)}
                            className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-sm transition cursor-pointer ${
                              isActive
                                ? 'bg-sky-50 dark:bg-sky-950/40 text-slate-900 dark:text-white'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1E232B]'
                            }`}
                          >
                            <span className="font-medium">{item.name}</span>
                            {isUsed && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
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

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleHint}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-3 py-2.5 text-xs font-bold text-amber-800 dark:text-amber-300 transition hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Hint
                </button>
                <ConfirmGiveUpButton onConfirm={handleGiveUp} className="rounded-xl py-2.5" />
              </div>
            </div>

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
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {status === 'won' ? (
                    <>
                      <Trophy className="h-4 w-4" />
                      Solved in {guesses.length} guess{guesses.length === 1 ? '' : 'es'}
                      {hintCount > 0 ? ` · ${hintCount} hint${hintCount === 1 ? '' : 's'}` : ''}
                    </>
                  ) : (
                    <>
                      <Flag className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                      <span className="text-slate-500 dark:text-slate-400">
                        The secret player was
                      </span>
                    </>
                  )}
                </div>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {target.name}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md bg-slate-100 dark:bg-[#0F1216] border border-[#D5CCB8] dark:border-[#2A303A] px-2 py-0.5 font-semibold text-slate-700 dark:text-slate-200">
                    {target.country}
                  </span>
                  <span className="rounded-md bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 px-2 py-0.5 font-semibold text-sky-800 dark:text-sky-300">
                    {targetRole}
                  </span>
                  {target.firstSeason && target.lastSeason && (
                    <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2 py-0.5 font-semibold text-amber-800 dark:text-amber-300">
                      {target.firstSeason}–{target.lastSeason}
                    </span>
                  )}
                  {target.teams.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 font-bold text-emerald-800 dark:text-emerald-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-[#1E232B] cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Share'}
                </button>
                <button
                  type="button"
                  onClick={() => handleNewPlayer(poolMode)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] dark:bg-sky-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-[#0369A1] dark:hover:bg-sky-500 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Next Player
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-lg border border-[#E7E4DC] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] p-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Matches</div>
                <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">{target.matches}</div>
              </div>
              <div className="rounded-lg border border-[#E7E4DC] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] p-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Seasons</div>
                <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">{target.seasons}</div>
              </div>
              <div className="rounded-lg border border-[#E7E4DC] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] p-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Runs</div>
                <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">{target.stats?.runs ?? 0}</div>
              </div>
              <div className="rounded-lg border border-[#E7E4DC] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] p-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Wickets</div>
                <div className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">{target.stats?.wickets ?? 0}</div>
              </div>
            </div>

            {awardLabels.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
                <Award className="h-4 w-4 shrink-0" />
                <span className="font-semibold">{awardLabels.join(' · ')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Latest Guess Callout */}
      {latestGuess && !isFinished && (() => {
        const tier = getRankTier(latestGuess.rank, rankings.total);
        const styles = getTierStyles(tier.key);
        return (
          <div className={`rounded-xl border-2 ${styles.border} bg-[#FBF8F1] dark:bg-[#171B21] p-3 shadow-sm`}>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Latest
                </span>
                <span className="truncate font-bold text-sm text-slate-900 dark:text-white">
                  {latestGuess.name}
                </span>
                {latestGuess.isHint && (
                  <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                    Hint
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[11px] font-bold ${styles.text}`}>{tier.label}</span>
                <span className={`rounded-md px-2 py-0.5 font-mono text-sm font-bold tabular-nums ${styles.badge}`}>
                  #{latestGuess.rank}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#0F1216] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                style={{ width: `${tier.barPct}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Sorted Guesses List */}
      {sortedGuesses.length > 0 && (
        <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 sm:p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            <span>Your Guesses (Closest First)</span>
            <span>Out of {rankings.total}</span>
          </div>

          <div className="space-y-1.5">
            {sortedGuesses.map((g) => {
              const tier = getRankTier(g.rank, rankings.total);
              const styles = getTierStyles(tier.key);
              return (
                <div
                  key={g.playerId}
                  className={`rounded-xl border ${styles.border} bg-[#FBF8F1] dark:bg-[#0F1216]/70 px-3 py-2`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {g.name}
                      </span>
                      {g.isHint && (
                        <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300">
                          Hint
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`hidden sm:inline text-[11px] font-semibold ${styles.text}`}>
                        {tier.label}
                      </span>
                      <span className={`rounded-md px-2 py-0.5 font-mono text-sm font-bold tabular-nums ${styles.badge}`}>
                        #{g.rank}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-[#1E232B] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${styles.bar}`}
                      style={{ width: `${tier.barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Post-Game Top 15 Closest Players */}
      {isFinished && (
        <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => setShowTop15((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] transition cursor-pointer"
          >
            <span>Top 15 Closest Cricketers</span>
            {showTop15 ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showTop15 && (
            <div className="border-t border-[#D5CCB8] dark:border-[#2A303A] divide-y divide-[#F0EFEA] dark:divide-[#242933]">
              {rankings.orderedIds.slice(0, 15).map((id, idx) => {
                const p = playerById.get(id);
                if (!p) return null;
                const role = formatRoleLabel(inferPlayerRole(p));
                const wasGuessed = guessedIds.has(id);
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-2 px-4 py-2 text-sm ${
                      idx === 0
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                        : wasGuessed
                        ? 'bg-sky-50/50 dark:bg-sky-950/20'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 font-mono font-bold text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        #{idx + 1}
                      </span>
                      <span className="truncate font-semibold text-slate-900 dark:text-white">
                        {p.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      <span className="hidden sm:inline">{p.country}</span>
                      <span className="hidden sm:inline">·</span>
                      <span>{role}</span>
                      <span className="rounded bg-slate-100 dark:bg-[#0F1216] px-1.5 py-0.5 font-semibold text-slate-700 dark:text-slate-300">
                        {p.teams.slice(0, 3).join('/')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Empty State Help */}
      {guesses.length === 0 && !isFinished && (
        <div className="rounded-xl border border-dashed border-[#D5CCB8] dark:border-[#2A303A] p-4 text-center text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Start with any IPL cricketer — like Virat Kohli, MS Dhoni, or Jasprit Bumrah.
          </p>
          <p>
            Every guess returns a rank from <strong className="text-slate-700 dark:text-slate-300">#1</strong> (exact match) to <strong className="text-slate-700 dark:text-slate-300">#{rankings.total}</strong>. Use similarities in teams, nationality, role &amp; career stats to narrow it down!
          </p>
        </div>
      )}
    </div>
  );
}
