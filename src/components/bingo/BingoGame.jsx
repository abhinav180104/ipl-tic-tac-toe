import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, SlidersHorizontal, Play, Shuffle } from 'lucide-react';
import {
  DEFAULT_DECK_SIZE,
  applyBingoClaim,
  applyBingoSkip,
  createInitialBingoState,
  loadBingoStats,
  saveBingoStats,
} from '../../utils/bingoEngine.js';
import BingoSetup from './BingoSetup.jsx';
import BingoBoard from './BingoBoard.jsx';
import BingoPlayerCard from './BingoPlayerCard.jsx';
import BingoSummary from './BingoSummary.jsx';

export default function BingoGame({ players, onBackToHub }) {
  const [phase, setPhase] = useState('setup');
  const [preset, setPreset] = useState('mixed');
  const [difficulty, setDifficulty] = useState('medium');
  const [timerDuration, setTimerDuration] = useState(15); // 15 | 30 | 45 | null
  const timerEnabled = timerDuration !== null;
  const activeDuration = timerDuration ?? 15;
  const [timeLeft, setTimeLeft] = useState(15);
  const [bingoState, setBingoState] = useState(null);
  const [stats, setStats] = useState(() => loadBingoStats());
  const [shakingTile, setShakingTile] = useState(null);
  const [lastClaimedTile, setLastClaimedTile] = useState(null);
  const [burnedFlash, setBurnedFlash] = useState(false);
  const [toast, setToast] = useState(null);
  const [revealMode, setRevealMode] = useState(false);
  const [revealTileIndex, setRevealTileIndex] = useState(null);

  const shakeTimeoutRef = useRef(null);
  const burnTimeoutRef = useRef(null);
  const toastTimeoutRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const showToast = useCallback((message, tone = 'info', duration = 1800) => {
    setToast({ message, tone });
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimeoutRef.current) clearTimeout(shakeTimeoutRef.current);
      if (burnTimeoutRef.current) clearTimeout(burnTimeoutRef.current);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const recordOutcome = useCallback((nextState) => {
    if (nextState.status !== 'won' && nextState.status !== 'lost') return;
    const modeKey = nextState.difficulty || 'medium';
    const remaining = Math.max(0, nextState.deck.length - nextState.deckIndex);

    setStats((prev) => {
      const curr = prev?.[modeKey] || {
        wins: 0,
        losses: 0,
        streak: 0,
        bestRemaining: null,
      };
      const updated = {
        ...prev,
        [modeKey]: {
          wins: curr.wins + (nextState.status === 'won' ? 1 : 0),
          losses: curr.losses + (nextState.status === 'lost' ? 1 : 0),
          streak: nextState.status === 'won' ? curr.streak + 1 : 0,
          bestRemaining:
            nextState.status === 'won'
              ? curr.bestRemaining === null
                ? remaining
                : Math.max(curr.bestRemaining, remaining)
              : curr.bestRemaining,
        },
      };
      saveBingoStats(updated);
      return updated;
    });
  }, []);

  const startNewGame = useCallback(() => {
    const initial = createInitialBingoState(players, {
      preset,
      difficulty,
    });
    setBingoState(initial);
    setPhase('ready');
    setTimeLeft(activeDuration);
    setShakingTile(null);
    setLastClaimedTile(null);
    setToast(null);
    setRevealMode(false);
    setRevealTileIndex(null);
  }, [players, preset, difficulty, activeDuration]);

  const handleSkip = useCallback(() => {
    if (!bingoState || bingoState.status !== 'playing') return;
    const result = applyBingoSkip(bingoState);
    if (result.outcome === 'ignored') return;

    setBingoState(result.state);
    setTimeLeft(activeDuration);
    showToast('Player skipped', 'info');
    if (result.state.status !== 'playing') {
      recordOutcome(result.state);
    }
  }, [bingoState, activeDuration, recordOutcome, showToast]);

  // 15s shot clock auto-skip
  useEffect(() => {
    if (
      phase !== 'playing' ||
      !timerEnabled ||
      !bingoState ||
      bingoState.status !== 'playing'
    ) {
      return undefined;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, timerEnabled, bingoState?.status, bingoState?.deckIndex]);

  useEffect(() => {
    if (
      phase === 'playing' &&
      timerEnabled &&
      bingoState?.status === 'playing' &&
      timeLeft === 0
    ) {
      handleSkip();
    }
  }, [phase, timerEnabled, bingoState?.status, timeLeft, handleSkip]);

  const handleTileClick = useCallback(
    (tileIndex) => {
      if (!bingoState) return;

      if (revealMode) {
        setRevealTileIndex(tileIndex);
        return;
      }

      if (phase !== 'playing' || bingoState.status !== 'playing') return;

      const result = applyBingoClaim(bingoState, tileIndex);
      if (result.outcome === 'ignored') return;

      if (result.outcome === 'correct') {
        setBingoState(result.state);
        setLastClaimedTile(tileIndex);
        setTimeLeft(activeDuration);
        showToast(
          `${result.player?.name || 'Player'} placed!`,
          'success'
        );
        if (result.state.status !== 'playing') {
          recordOutcome(result.state);
        }
      } else if (result.outcome === 'wrong') {
        setBingoState(result.state);
        setShakingTile(tileIndex);
        setTimeLeft(activeDuration);
        if (result.extraBurned > 0) {
          setBurnedFlash(true);
          if (burnTimeoutRef.current) clearTimeout(burnTimeoutRef.current);
          burnTimeoutRef.current = setTimeout(() => setBurnedFlash(false), 1800);
        }
        showToast(
          result.burnedPlayer
            ? `Wrong! Discarded ${result.player?.name || 'player'} + burned ${result.burnedPlayer.name} (-2 cards)`
            : `Wrong! Discarded ${result.player?.name || 'player'} (-1 card)`,
          'error',
          3400
        );
        if (shakeTimeoutRef.current) clearTimeout(shakeTimeoutRef.current);
        shakeTimeoutRef.current = setTimeout(() => setShakingTile(null), 380);
        if (result.state.status !== 'playing') {
          recordOutcome(result.state);
        }
      }
    },
    [phase, bingoState, revealMode, activeDuration, recordOutcome, showToast]
  );

  useEffect(() => {
    const handleSkipKey = (e) => {
      if (e.key.toLowerCase() !== 's' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (phase !== 'playing' || bingoState?.status !== 'playing' || revealTileIndex !== null) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      handleSkip();
    };
    window.addEventListener('keydown', handleSkipKey);
    return () => window.removeEventListener('keydown', handleSkipKey);
  }, [phase, bingoState?.status, revealTileIndex, handleSkip]);

  if (phase === 'setup' || !bingoState) {
    return (
      <BingoSetup
        preset={preset}
        onPresetChange={setPreset}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        timerDuration={timerDuration}
        onTimerDurationChange={setTimerDuration}
        stats={stats[difficulty]}
        onStart={startNewGame}
        onBackToHub={onBackToHub}
      />
    );
  }

  const currentPlayer =
    bingoState.deckIndex < bingoState.deck.length
      ? bingoState.deck[bingoState.deckIndex]
      : null;
  const remainingCount = Math.max(
    0,
    bingoState.deck.length - bingoState.deckIndex
  );
  const isFinished = bingoState.status !== 'playing';
  const revealTile =
    revealTileIndex !== null ? bingoState.tiles[revealTileIndex] : null;
  const revealPlayers = revealTile
    ? bingoState.deckMatchesByTile?.[revealTile.id] || []
    : [];
  const claimedPlayerId =
    revealTileIndex !== null
      ? bingoState.claimed[revealTileIndex]?.player?.id ?? null
      : null;

  return (
    <div className="mx-auto w-full max-w-4xl py-1 sm:py-2 space-y-3">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <button
          type="button"
          onClick={startNewGame}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      {/* Side-by-side PC layout: Player Card on left, 4x4 Board on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
        <div className="space-y-3">
          {/* Ready preview card (Pitch Inspection), Active player card, or Post-game summary */}
          {phase === 'ready' ? (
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
                  IPL <span className="italic font-medium text-violet-300">Bingo</span>
                </h1>
                <span className="rounded-md bg-white/15 border border-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100 capitalize">
                  {difficulty}
                </span>
              </div>
              <p className="mt-1 text-xs text-emerald-100/90">
                Pitch inspection — study the 16 tiles before your innings begins.
              </p>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Deck
              </div>
              <div className="font-display text-xl font-extrabold leading-none tabular-nums">
                {bingoState.deck.length}
              </div>
            </div>
          </div>

          <div className="p-4 text-center space-y-3">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Scan the 16 tiles below before drawing your first cricketer.
              {timerEnabled ? ` The ${timerDuration}s shot clock starts when you draw.` : ''}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPhase('playing');
                setTimeLeft(activeDuration);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] hover:bg-[#14532D] dark:bg-emerald-600 dark:hover:bg-emerald-500 px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-sm transition cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Draw First Player
            </button>
            <button
              type="button"
              onClick={startNewGame}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CCB8] dark:border-[#2A303A] bg-[#EFE9DC] dark:bg-[#0F1216] hover:bg-slate-200/70 dark:hover:bg-[#1F252E] px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <Shuffle className="h-4 w-4" />
              Shuffle Board
            </button>
          </div>
          </div>
        </div>
      ) : !isFinished ? (
        <BingoPlayerCard
          currentPlayer={currentPlayer}
          remainingCount={remainingCount}
          totalDeck={bingoState.deck.length}
          wrongGuesses={bingoState.wrongGuesses}
          skippedCount={bingoState.skippedCount}
          burnedCards={bingoState.burnedCards || 0}
          burnedFlash={burnedFlash}
          timerEnabled={timerEnabled}
          timeLeft={timeLeft}
          timerDuration={activeDuration}
          disabled={false}
          onSkip={handleSkip}
        />
      ) : (
        <BingoSummary
          bingoState={bingoState}
          status={phase === 'ready' ? 'ready' : bingoState.status}
          difficulty={bingoState.difficulty}
          remainingCount={remainingCount}
          wrongGuesses={bingoState.wrongGuesses}
          skippedCount={bingoState.skippedCount}
          stats={stats[bingoState.difficulty]}
          revealMode={revealMode}
          onToggleReveal={() => {
            setRevealMode((prev) => {
              const next = !prev;
              if (!next) setRevealTileIndex(null);
              return next;
            });
          }}
          onNewBoard={startNewGame}
          onBackToHub={onBackToHub}
          revealTile={revealTile}
          revealPlayers={revealPlayers}
          claimedPlayerId={claimedPlayerId}
          onCloseReveal={() => setRevealTileIndex(null)}
        />
      )}

          {/* Inline toast below card so the board never shifts vertically */}
          {toast && (
            <div
              className={`rounded-xl border px-3.5 py-2 text-center text-xs font-bold transition ${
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
        </div>

        {/* 4x4 Bingo Board */}
        <div className="w-full max-w-[490px] mx-auto lg:mx-0">
          <BingoBoard
            tiles={bingoState.tiles}
            claimed={bingoState.claimed}
            winningLine={bingoState.winningLine}
            status={phase === 'ready' ? 'ready' : bingoState.status}
            revealMode={revealMode}
            shakingTile={shakingTile}
            lastClaimedTile={lastClaimedTile}
            onTileClick={handleTileClick}
          />
        </div>
      </div>
    </div>
  );
}
