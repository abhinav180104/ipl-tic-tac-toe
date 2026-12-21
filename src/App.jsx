import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import playersData from './data/players.json';
import { ALL_CRITERIA, buildCriteriaPairIndex, getPairKey } from './data/criteria.js';
import { generateBoard } from './utils/boardGenerator.js';
import { checkWinner, validateGuess } from './utils/gameLogic.js';
import { chooseCpuMove } from './utils/cpuAI.js';
import Navbar from './components/Navbar.jsx';
import HeaderControls from './components/HeaderControls.jsx';
import ScoreboardBar from './components/ScoreboardBar.jsx';
import GameGrid from './components/GameGrid.jsx';
import SearchModal from './components/SearchModal.jsx';
import AnswerRevealModal from './components/AnswerRevealModal.jsx';
import HowToPlayModal from './components/HowToPlayModal.jsx';
import Footer from './components/Footer.jsx';

const TURN_SECONDS = 30;

export default function App() {
  const pairIndex = useMemo(() => buildCriteriaPairIndex(ALL_CRITERIA, playersData), []);
  const playerById = useMemo(() => {
    const map = new Map();
    for (const p of playersData) map.set(p.id, p);
    return map;
  }, []);

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = localStorage.getItem('ipl-grid-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ipl-grid-theme', theme);
  }, [theme]);

  const [mode, setMode] = useState('cpu'); // 'cpu' | '2p' | 'solo'
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [preset, setPreset] = useState('mixed'); // 'mixed' | 'all-teams' | 'active-teams'
  const [soloMaxGuesses, setSoloMaxGuesses] = useState(9);
  const [timerEnabled, setTimerEnabled] = useState(false);

  const [board, setBoard] = useState(() => generateBoard(pairIndex, 'mixed'));
  const [cells, setCells] = useState(Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState('X');
  const [gameResult, setGameResult] = useState(null); // { winner: 'X'|'O'|'DRAW'|'SOLO_WIN'|'SOLO_LOSS', line }
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [soloGuessesLeft, setSoloGuessesLeft] = useState(9);

  const [cpuThinking, setCpuThinking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TURN_SECONDS);
  const [shakingCell, setShakingCell] = useState(null);
  const [toast, setToast] = useState(null);

  const [activeCellIndex, setActiveCellIndex] = useState(null);
  const [revealMode, setRevealMode] = useState(false);
  const [revealCellIndex, setRevealCellIndex] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const cpuTimeoutRef = useRef(null);
  const toastTimeoutRef = useRef(null);

  const usedPlayerIds = useMemo(() => {
    const set = new Set();
    for (const cell of cells) {
      if (cell?.player?.id) set.add(cell.player.id);
    }
    return set;
  }, [cells]);

  const showToast = useCallback((message, tone = 'info') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, tone });
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const triggerShake = useCallback((idx) => {
    setShakingCell(idx);
    setTimeout(() => setShakingCell((prev) => (prev === idx ? null : prev)), 450);
  }, []);

  const resetBoard = useCallback(
    (nextPreset = preset, nextSoloMax = soloMaxGuesses) => {
      if (cpuTimeoutRef.current) {
        clearTimeout(cpuTimeoutRef.current);
        cpuTimeoutRef.current = null;
      }
      setBoard(generateBoard(pairIndex, nextPreset));
      setCells(Array(9).fill(null));
      setCurrentTurn('X');
      setGameResult(null);
      setCpuThinking(false);
      setTimeLeft(TURN_SECONDS);
      setActiveCellIndex(null);
      setRevealMode(false);
      setRevealCellIndex(null);
      setSoloGuessesLeft(nextSoloMax);
    },
    [pairIndex, preset, soloMaxGuesses]
  );

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    resetBoard(preset, soloMaxGuesses);
  };

  const handlePresetChange = (nextPreset) => {
    setPreset(nextPreset);
    resetBoard(nextPreset, soloMaxGuesses);
  };

  const handleSoloMaxGuessesChange = (n) => {
    setSoloMaxGuesses(n);
    resetBoard(preset, n);
  };

  const finishGame = useCallback(
    (result) => {
      setGameResult(result);
      setActiveCellIndex(null);
      if (mode !== 'solo') {
        setScores((prev) => {
          if (result.winner === 'X') return { ...prev, X: prev.X + 1 };
          if (result.winner === 'O') return { ...prev, O: prev.O + 1 };
          return { ...prev, draws: prev.draws + 1 };
        });
      }
    },
    [mode]
  );

  const handleSkipTurn = useCallback(() => {
    if (gameResult || cpuThinking || mode === 'solo') return;
    const nextTurn = currentTurn === 'X' ? 'O' : 'X';
    showToast(`Player ${currentTurn} forfeited their turn.`, 'info');
    setCurrentTurn(nextTurn);
    setTimeLeft(TURN_SECONDS);
  }, [gameResult, cpuThinking, mode, currentTurn, showToast]);

  // Optional 30s turn timer
  useEffect(() => {
    if (!timerEnabled || gameResult || cpuThinking) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (mode === 'solo') {
            setSoloGuessesLeft((g) => {
              const nextG = g - 1;
              if (nextG <= 0) {
                finishGame({ winner: 'SOLO_LOSS', line: null });
              }
              return nextG;
            });
            showToast('Time up! Lost 1 guess.', 'error');
          } else {
            const nextTurn = currentTurn === 'X' ? 'O' : 'X';
            showToast(`Time up! Turn passed to ${nextTurn}.`, 'error');
            setCurrentTurn(nextTurn);
          }
          return TURN_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerEnabled, gameResult, cpuThinking, mode, currentTurn, finishGame, showToast]);

  // CPU Turn Effect
  useEffect(() => {
    if (mode !== 'cpu' || currentTurn !== 'O' || gameResult) return;

    setCpuThinking(true);
    const delay = 1000 + Math.floor(Math.random() * 500);

    cpuTimeoutRef.current = setTimeout(() => {
      const move = chooseCpuMove({
        cells,
        rowCriteria: board.rowCriteria,
        colCriteria: board.colCriteria,
        usedPlayerIds,
        difficulty,
        pairIndex,
      });

      setCpuThinking(false);

      if (move.missed || move.cellIndex === null) {
        showToast('CPU missed and forfeited its turn!', 'info');
        setCurrentTurn('X');
        setTimeLeft(TURN_SECONDS);
        return;
      }

      const nextCells = [...cells];
      nextCells[move.cellIndex] = { owner: 'O', player: move.player };
      setCells(nextCells);

      const outcome = checkWinner(nextCells);
      if (outcome) {
        finishGame(outcome);
      } else {
        setCurrentTurn('X');
        setTimeLeft(TURN_SECONDS);
      }
    }, delay);

    return () => {
      if (cpuTimeoutRef.current) clearTimeout(cpuTimeoutRef.current);
    };
  }, [mode, currentTurn, gameResult, cells, board, usedPlayerIds, difficulty, pairIndex, finishGame, showToast]);

  const handleCellClick = (idx) => {
    if (gameResult) {
      if (revealMode) {
        setRevealCellIndex(idx);
      }
      return;
    }
    if (cpuThinking || cells[idx] !== null) return;
    if (mode === 'cpu' && currentTurn === 'O') return;
    setActiveCellIndex(idx);
  };

  const handleSelectPlayer = (playerId) => {
    if (activeCellIndex === null) return;
    const idx = activeCellIndex;
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    const player = playerById.get(playerId);

    const { valid, reason } = validateGuess(
      player,
      board.rowCriteria[r],
      board.colCriteria[c],
      usedPlayerIds
    );

    setActiveCellIndex(null);

    if (!valid) {
      triggerShake(idx);
      showToast(reason, 'error');

      if (mode === 'solo') {
        const nextGuesses = soloGuessesLeft - 1;
        setSoloGuessesLeft(nextGuesses);
        if (nextGuesses <= 0) {
          finishGame({ winner: 'SOLO_LOSS', line: null });
        }
      } else {
        setCurrentTurn(currentTurn === 'X' ? 'O' : 'X');
        setTimeLeft(TURN_SECONDS);
      }
      return;
    }

    const nextCells = [...cells];
    nextCells[idx] = { owner: mode === 'solo' ? 'X' : currentTurn, player };
    setCells(nextCells);

    if (mode === 'solo') {
      const filled = nextCells.filter(Boolean).length;
      const nextGuesses = soloGuessesLeft - 1;
      setSoloGuessesLeft(nextGuesses);
      if (filled === 9) {
        finishGame({ winner: 'SOLO_WIN', line: null });
      } else if (nextGuesses <= 0) {
        finishGame({ winner: 'SOLO_LOSS', line: null });
      } else {
        setTimeLeft(TURN_SECONDS);
      }
    } else {
      const outcome = checkWinner(nextCells);
      if (outcome) {
        finishGame(outcome);
      } else {
        setCurrentTurn(currentTurn === 'X' ? 'O' : 'X');
        setTimeLeft(TURN_SECONDS);
      }
    }
  };

  const soloCellsFilled = cells.filter(Boolean).length;

  const activeRow = activeCellIndex !== null ? board.rowCriteria[Math.floor(activeCellIndex / 3)] : null;
  const activeCol = activeCellIndex !== null ? board.colCriteria[activeCellIndex % 3] : null;

  const revealRow = revealCellIndex !== null ? board.rowCriteria[Math.floor(revealCellIndex / 3)] : null;
  const revealCol = revealCellIndex !== null ? board.colCriteria[revealCellIndex % 3] : null;
  const revealValidPlayers =
    revealRow && revealCol ? pairIndex.get(getPairKey(revealRow.id, revealCol.id)) || [] : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <main className="flex-1 w-full px-4 py-5 sm:py-7 flex flex-col gap-4">
        <HeaderControls
          mode={mode}
          onModeChange={handleModeChange}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          preset={preset}
          onPresetChange={handlePresetChange}
          soloMaxGuesses={soloMaxGuesses}
          onSoloMaxGuessesChange={handleSoloMaxGuessesChange}
          timerEnabled={timerEnabled}
          onToggleTimer={() => {
            setTimerEnabled((v) => !v);
            setTimeLeft(TURN_SECONDS);
          }}
          onNewBoard={() => resetBoard(preset, soloMaxGuesses)}
        />

      <ScoreboardBar
        mode={mode}
        scores={scores}
        currentTurn={currentTurn}
        cpuThinking={cpuThinking}
        gameOver={Boolean(gameResult)}
        timerEnabled={timerEnabled}
        timeLeft={timeLeft}
        soloCellsFilled={soloCellsFilled}
        soloGuessesLeft={soloGuessesLeft}
        onSkipTurn={handleSkipTurn}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="w-full max-w-md mx-auto">
          <div
            className={`rounded-lg border px-3.5 py-2 text-center text-xs font-semibold ${
              toast.tone === 'error'
                ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                : 'border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] text-slate-800 dark:text-slate-200'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      {/* End-of-Game Summary Banner */}
      {gameResult && (
        <div className="w-full max-w-2xl mx-auto rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <div className="font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              {gameResult.winner === 'X' && 'Player X Wins!'}
              {gameResult.winner === 'O' && (mode === 'cpu' ? 'CPU (O) Wins!' : 'Player O Wins!')}
              {gameResult.winner === 'DRAW' && "It's a Draw!"}
              {gameResult.winner === 'SOLO_WIN' && 'Grid Complete! You Win!'}
              {gameResult.winner === 'SOLO_LOSS' && `Out of Guesses! (${soloCellsFilled}/9 Filled)`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {revealMode
                ? 'Click any square on the grid to see all valid cricketers.'
                : 'Reveal possible answers or start a fresh board.'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
                revealMode
                  ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1E232B]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{revealMode ? 'Hide Reveal' : 'Reveal Possible Answers'}</span>
            </button>

            <button
              type="button"
              onClick={() => resetBoard(preset, soloMaxGuesses)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>New Board</span>
            </button>
          </div>
        </div>
      )}

      <GameGrid
        rowCriteria={board.rowCriteria}
        colCriteria={board.colCriteria}
        cells={cells}
        winLine={gameResult?.line}
        gameOver={Boolean(gameResult)}
        revealMode={revealMode}
        shakingCell={shakingCell}
        disabled={cpuThinking}
        onCellClick={handleCellClick}
      />

      <SearchModal
        isOpen={activeCellIndex !== null}
        rowCriterion={activeRow}
        colCriterion={activeCol}
        players={playersData}
        usedPlayerIds={usedPlayerIds}
        onSelectPlayer={handleSelectPlayer}
        onClose={() => setActiveCellIndex(null)}
      />

      <AnswerRevealModal
        isOpen={revealCellIndex !== null}
        rowCriterion={revealRow}
        colCriterion={revealCol}
        validPlayers={revealValidPlayers}
        claimedPlayerId={revealCellIndex !== null ? cells[revealCellIndex]?.player?.id : null}
        onClose={() => setRevealCellIndex(null)}
      />

      <HowToPlayModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      </main>

      <Footer onOpenHelp={() => setHelpOpen(true)} />
    </div>
  );
}
