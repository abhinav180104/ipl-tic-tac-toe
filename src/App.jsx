import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Eye, RefreshCw, Share2, Check } from 'lucide-react';
import playersData from './data/players.json';
import { ALL_CRITERIA, buildCriteriaPairIndex, getPairKey } from './data/criteria.js';
import { generateBoard } from './utils/boardGenerator.js';
import { checkWinner, validateGuess } from './utils/gameLogic.js';
import { chooseCpuMove } from './utils/cpuAI.js';
import {
  createHostSession,
  joinGuestSession,
  serializeOnlineState,
  hydrateOnlineState,
} from './utils/multiplayer.js';
import { trackGameView } from './utils/analytics.js';
import Navbar from './components/Navbar.jsx';
import GameSidebar from './components/GameSidebar.jsx';
import GameHub from './components/GameHub.jsx';
import BingoGame from './components/bingo/BingoGame.jsx';
import TenableGame from './components/tenable/TenableGame.jsx';
import ContextoGame from './components/contexto/ContextoGame.jsx';
import CareerPathGame from './components/careerpath/CareerPathGame.jsx';
import MissingXiGame from './components/missingxi/MissingXiGame.jsx';
import HomePage from './components/HomePage.jsx';
import { GridTopBar, GridHeaderCard } from './components/HeaderControls.jsx';
import OnlineLobby from './components/OnlineLobby.jsx';
import ScoreboardBar from './components/ScoreboardBar.jsx';
import GameGrid from './components/GameGrid.jsx';
import SearchModal from './components/SearchModal.jsx';
import AnswerRevealModal from './components/AnswerRevealModal.jsx';
import HowToPlayModal from './components/HowToPlayModal.jsx';
import ChangelogModal from './components/ChangelogModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import Footer from './components/Footer.jsx';
import { buildGridShareText, copyTextToClipboard } from './utils/shareUtils.js';

const VALID_GAMES = new Set(['hub', 'grid', 'bingo', 'tenable', 'contexto', 'careerpath', 'missingxi']);

function readGameFromUrl() {
  if (typeof window === 'undefined') return 'hub';
  if (new URLSearchParams(window.location.search).get('room')) return 'grid';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return VALID_GAMES.has(hash) ? hash : 'hub';
}

const TURN_SECONDS = 30;

export default function App() {
  const pairIndex = useMemo(() => buildCriteriaPairIndex(ALL_CRITERIA, playersData), []);
  const playerById = useMemo(() => {
    const map = new Map();
    for (const p of playersData) map.set(p.id, p);
    return map;
  }, []);
  const criteriaById = useMemo(() => {
    const map = new Map();
    for (const c of ALL_CRITERIA) map.set(c.id, c);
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

  const [activeGame, setActiveGame] = useState(readGameFromUrl);

  useEffect(() => {
    trackGameView(activeGame);
  }, [activeGame]);

  const [view, setView] = useState(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('room')) {
      return 'game';
    }
    return 'home';
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeGame, view]);
  const [mode, setMode] = useState(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('room')) {
      return 'online';
    }
    return 'cpu';
  }); // 'cpu' | '2p' | 'online' | 'solo'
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
  const [changelogOpen, setChangelogOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash.replace('#', '').toLowerCase() === 'changelog';
  });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [gridCopied, setGridCopied] = useState(false);

  const openChangelog = useCallback(() => {
    setChangelogOpen(true);
  }, []);

  const closeChangelog = useCallback(() => {
    setChangelogOpen(false);
    if (typeof window !== 'undefined' && window.location.hash.replace('#', '').toLowerCase() === 'changelog') {
      const url = new URL(window.location.href);
      url.hash = '';
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  // Sync browser Back/Forward & hash links
  useEffect(() => {
    const syncFromUrl = () => {
      const rawHash = window.location.hash.replace('#', '').toLowerCase();
      if (rawHash === 'changelog') {
        setChangelogOpen(true);
        return;
      }
      setChangelogOpen(false);
      const next = readGameFromUrl();
      setActiveGame(next);
      if (next === 'grid' && !new URLSearchParams(window.location.search).get('room')) {
        setView('home');
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K (Quick Switch) and ? (Help)
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      const tag = document.activeElement?.tagName;
      if (
        e.key === '?' &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        !paletteOpen &&
        activeCellIndex === null &&
        revealCellIndex === null
      ) {
        e.preventDefault();
        setHelpOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [paletteOpen, activeCellIndex, revealCellIndex]);

  const [onlineState, setOnlineState] = useState({
    status: 'idle', // 'idle' | 'waiting' | 'joining' | 'connected' | 'disconnected'
    role: null, // 'X' | 'O' | null
    code: '',
    error: null,
  });

  const onlineSessionRef = useRef(null);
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
      setGridCopied(false);
    },
    [pairIndex, preset, soloMaxGuesses]
  );

  const handleSelectGame = useCallback((nextGame) => {
    const url = new URL(window.location.href);
    if (nextGame !== 'grid') {
      onlineSessionRef.current?.destroy();
      onlineSessionRef.current = null;
      setOnlineState({ status: 'idle', role: null, code: '', error: null });
      if (url.searchParams.has('room')) {
        url.searchParams.delete('room');
      }
    }
    const targetHash = nextGame === 'hub' ? '' : `#${nextGame}`;
    if (window.location.hash !== targetHash || (nextGame !== 'grid' && window.location.search.includes('room='))) {
      url.hash = targetHash;
      window.history.pushState(null, '', url.toString());
    }
    setActiveGame(nextGame);
  }, []);

  const handleGoHome = useCallback(() => {
    onlineSessionRef.current?.destroy();
    onlineSessionRef.current = null;
    setOnlineState({ status: 'idle', role: null, code: '', error: null });
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
    setView('home');
  }, []);

  const handleSelectModeFromHome = useCallback(
    (selectedMode) => {
      setMode(selectedMode);
      setView('game');
      resetBoard(preset, soloMaxGuesses);
    },
    [preset, soloMaxGuesses, resetBoard]
  );

  const handleModeChange = (nextMode) => {
    if (mode === 'online' && nextMode !== 'online') {
      onlineSessionRef.current?.destroy();
      onlineSessionRef.current = null;
      setOnlineState({ status: 'idle', role: null, code: '', error: null });
    }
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

  const broadcastOnlineState = useCallback(
    (nextState, extra = {}) => {
      if (onlineSessionRef.current) {
        onlineSessionRef.current.send({
          type: 'SYNC_STATE',
          state: serializeOnlineState(nextState),
          ...extra,
        });
      }
    },
    []
  );

  const handleLeaveRoom = useCallback(() => {
    onlineSessionRef.current?.destroy();
    onlineSessionRef.current = null;
    setOnlineState({ status: 'idle', role: null, code: '', error: null });
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleCreateRoom = useCallback(() => {
    onlineSessionRef.current?.destroy();
    const freshBoard = generateBoard(pairIndex, preset);
    const freshCells = Array(9).fill(null);
    setBoard(freshBoard);
    setCells(freshCells);
    setCurrentTurn('X');
    setGameResult(null);
    setScores({ X: 0, O: 0, draws: 0 });
    setRevealMode(false);
    setRevealCellIndex(null);

    const session = createHostSession({
      onRoomReady: (code) => {
        setOnlineState({ status: 'waiting', role: 'X', code, error: null });
      },
      onGuestConnected: () => {
        setOnlineState((prev) => ({ ...prev, status: 'connected', error: null }));
        session.send({
          type: 'SYNC_STATE',
          state: serializeOnlineState({
            board: freshBoard,
            cells: freshCells,
            currentTurn: 'X',
            gameResult: null,
            scores: { X: 0, O: 0, draws: 0 },
            preset,
          }),
        });
      },
      onMessage: (msg) => {
        if (msg?.type === 'GUEST_NEW_BOARD') {
          const nb = generateBoard(pairIndex, preset);
          const nc = Array(9).fill(null);
          setBoard(nb);
          setCells(nc);
          setCurrentTurn('X');
          setGameResult(null);
          setRevealMode(false);
          setRevealCellIndex(null);
          setScores((prevScores) => {
            session.send({
              type: 'SYNC_STATE',
              state: serializeOnlineState({
                board: nb,
                cells: nc,
                currentTurn: 'X',
                gameResult: null,
                scores: prevScores,
                preset,
              }),
            });
            return prevScores;
          });
        } else if (msg?.type === 'GUEST_SKIP') {
          setCurrentTurn((prevTurn) => {
            if (prevTurn !== 'O') return prevTurn;
            setCells((currCells) => {
              setBoard((currBoard) => {
                setScores((currScores) => {
                  session.send({
                    type: 'SYNC_STATE',
                    state: serializeOnlineState({
                      board: currBoard,
                      cells: currCells,
                      currentTurn: 'X',
                      gameResult: null,
                      scores: currScores,
                      preset,
                    }),
                    toast: { message: 'Player O forfeited their turn.', tone: 'info' },
                  });
                  return currScores;
                });
                return currBoard;
              });
              return currCells;
            });
            return 'X';
          });
        } else if (msg?.type === 'GUEST_GUESS') {
          const { cellIndex, playerId } = msg;
          setBoard((currBoard) => {
            setCells((currCells) => {
              const r = Math.floor(cellIndex / 3);
              const c = cellIndex % 3;
              const player = playerById.get(playerId);
              const used = new Set(currCells.filter(Boolean).map((cell) => cell.player.id));
              const { valid, reason } = validateGuess(
                player,
                currBoard.rowCriteria[r],
                currBoard.colCriteria[c],
                used
              );

              if (!valid) {
                triggerShake(cellIndex);
                showToast(reason, 'error');
                setCurrentTurn('X');
                setScores((currScores) => {
                  session.send({
                    type: 'SYNC_STATE',
                    state: serializeOnlineState({
                      board: currBoard,
                      cells: currCells,
                      currentTurn: 'X',
                      gameResult: null,
                      scores: currScores,
                      preset,
                    }),
                    toast: { message: reason, tone: 'error' },
                    shakeCell: cellIndex,
                  });
                  return currScores;
                });
                return currCells;
              }

              const nextCells = [...currCells];
              nextCells[cellIndex] = { owner: 'O', player };
              const outcome = checkWinner(nextCells);
              const nextTurn = outcome ? 'O' : 'X';
              if (outcome) setGameResult(outcome);
              else setCurrentTurn('X');

              setScores((currScores) => {
                const nextScores = outcome
                  ? {
                      ...currScores,
                      X: outcome.winner === 'X' ? currScores.X + 1 : currScores.X,
                      O: outcome.winner === 'O' ? currScores.O + 1 : currScores.O,
                      draws: outcome.winner === 'DRAW' ? currScores.draws + 1 : currScores.draws,
                    }
                  : currScores;
                session.send({
                  type: 'SYNC_STATE',
                  state: serializeOnlineState({
                    board: currBoard,
                    cells: nextCells,
                    currentTurn: nextTurn,
                    gameResult: outcome,
                    scores: nextScores,
                    preset,
                  }),
                });
                return nextScores;
              });
              return nextCells;
            });
            return currBoard;
          });
        }
      },
      onDisconnect: () => {
        setOnlineState((prev) => ({ ...prev, status: 'disconnected' }));
      },
      onError: (errMsg) => {
        setOnlineState((prev) => ({ ...prev, status: 'idle', error: errMsg }));
      },
    });
    onlineSessionRef.current = session;
  }, [pairIndex, preset, playerById, triggerShake, showToast]);

  const handleJoinRoom = useCallback(
    (code) => {
      onlineSessionRef.current?.destroy();
      setOnlineState({ status: 'joining', role: 'O', code, error: null });

      const session = joinGuestSession({
        code,
        onConnected: (normalizedCode) => {
          setOnlineState({ status: 'connected', role: 'O', code: normalizedCode, error: null });
        },
        onMessage: (msg) => {
          if (msg?.type === 'SYNC_STATE' && msg.state) {
            const hydrated = hydrateOnlineState(msg.state, criteriaById, playerById);
            setBoard(hydrated.board);
            setCells(hydrated.cells);
            setCurrentTurn(hydrated.currentTurn);
            setGameResult(hydrated.gameResult);
            setScores(hydrated.scores);
            setPreset(hydrated.preset);
            setTimeLeft(TURN_SECONDS);
            if (!hydrated.gameResult) {
              setRevealMode(false);
              setRevealCellIndex(null);
            }
            if (msg.toast) showToast(msg.toast.message, msg.toast.tone);
            if (msg.shakeCell !== undefined && msg.shakeCell !== null) {
              triggerShake(msg.shakeCell);
            }
          }
        },
        onDisconnect: () => {
          setOnlineState((prev) => ({ ...prev, status: 'disconnected' }));
        },
        onError: (errMsg) => {
          setOnlineState({ status: 'idle', role: null, code: '', error: errMsg });
        },
      });
      onlineSessionRef.current = session;
    },
    [criteriaById, playerById, showToast, triggerShake]
  );

  // Auto-join if ?room=CODE is in the URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setMode('online');
      handleJoinRoom(roomParam);
    }
    return () => {
      onlineSessionRef.current?.destroy();
    };
  }, [handleJoinRoom]);

  const handleSkipTurn = useCallback(() => {
    if (gameResult || cpuThinking || mode === 'solo') return;
    if (mode === 'online') {
      if (onlineState.status !== 'connected' || currentTurn !== onlineState.role) return;
      if (onlineState.role === 'O') {
        onlineSessionRef.current?.send({ type: 'GUEST_SKIP' });
        return;
      }
      const nextTurn = 'O';
      showToast('Player X forfeited their turn.', 'info');
      setCurrentTurn(nextTurn);
      setTimeLeft(TURN_SECONDS);
      broadcastOnlineState({
        board,
        cells,
        currentTurn: nextTurn,
        gameResult: null,
        scores,
        preset,
      }, { toast: { message: 'Player X forfeited their turn.', tone: 'info' } });
      return;
    }
    const nextTurn = currentTurn === 'X' ? 'O' : 'X';
    showToast(`Player ${currentTurn} forfeited their turn.`, 'info');
    setCurrentTurn(nextTurn);
    setTimeLeft(TURN_SECONDS);
  }, [gameResult, cpuThinking, mode, onlineState, currentTurn, showToast, broadcastOnlineState, board, cells, scores, preset]);

  // Optional 30s turn timer
  useEffect(() => {
    if (activeGame !== 'grid' || view !== 'game' || !timerEnabled || gameResult || cpuThinking) return;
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
  }, [activeGame, view, timerEnabled, gameResult, cpuThinking, mode, currentTurn, finishGame, showToast]);

  // CPU Turn Effect
  useEffect(() => {
    if (activeGame !== 'grid' || view !== 'game' || mode !== 'cpu' || currentTurn !== 'O' || gameResult) return;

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
  }, [activeGame, view, mode, currentTurn, gameResult, cells, board, usedPlayerIds, difficulty, pairIndex, finishGame, showToast]);

  const handleCellClick = (idx) => {
    if (gameResult) {
      if (revealMode) {
        setRevealCellIndex(idx);
      }
      return;
    }
    if (cpuThinking || cells[idx] !== null) return;
    if (mode === 'cpu' && currentTurn === 'O') return;
    if (mode === 'online' && (onlineState.status !== 'connected' || currentTurn !== onlineState.role)) return;
    setActiveCellIndex(idx);
  };

  const handleSelectPlayer = (playerId) => {
    if (activeCellIndex === null) return;
    const idx = activeCellIndex;

    if (mode === 'online' && onlineState.role === 'O') {
      setActiveCellIndex(null);
      onlineSessionRef.current?.send({ type: 'GUEST_GUESS', cellIndex: idx, playerId });
      return;
    }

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
        const nextTurn = currentTurn === 'X' ? 'O' : 'X';
        setCurrentTurn(nextTurn);
        setTimeLeft(TURN_SECONDS);
        if (mode === 'online' && onlineState.role === 'X') {
          broadcastOnlineState(
            { board, cells, currentTurn: nextTurn, gameResult: null, scores, preset },
            { toast: { message: reason, tone: 'error' }, shakeCell: idx }
          );
        }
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
        if (mode === 'online' && onlineState.role === 'X') {
          const nextScores = {
            ...scores,
            X: outcome.winner === 'X' ? scores.X + 1 : scores.X,
            O: outcome.winner === 'O' ? scores.O + 1 : scores.O,
            draws: outcome.winner === 'DRAW' ? scores.draws + 1 : scores.draws,
          };
          broadcastOnlineState({
            board,
            cells: nextCells,
            currentTurn,
            gameResult: outcome,
            scores: nextScores,
            preset,
          });
        }
      } else {
        const nextTurn = currentTurn === 'X' ? 'O' : 'X';
        setCurrentTurn(nextTurn);
        setTimeLeft(TURN_SECONDS);
        if (mode === 'online' && onlineState.role === 'X') {
          broadcastOnlineState({
            board,
            cells: nextCells,
            currentTurn: nextTurn,
            gameResult: null,
            scores,
            preset,
          });
        }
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
      {/* Solid cricket-emerald top rail */}
      <div className="sticky top-0 z-50 h-[2px] w-full bg-[#166534] dark:bg-emerald-500" />

      <div className="flex-1 flex min-w-0">
        <GameSidebar
          activeGame={activeGame}
          onSelectGame={(g) => {
            handleSelectGame(g);
            setSidebarOpen(false);
          }}
          mobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
          onOpenPalette={() => setPaletteOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenChangelog={openChangelog}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <Navbar
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            onOpenHelp={() => setHelpOpen(true)}
            onOpenPalette={() => setPaletteOpen(true)}
            activeGame={activeGame}
            onSelectGame={handleSelectGame}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          <main className="flex-1 w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-4">
        <div
          key={activeGame === 'grid' ? `grid-${view}` : activeGame}
          className="w-full flex-1 flex flex-col gap-4 animate-page-in"
        >
        {activeGame === 'hub' ? (
          <GameHub onSelectGame={handleSelectGame} />
        ) : activeGame === 'bingo' ? (
          <BingoGame players={playersData} onBackToHub={() => handleSelectGame('hub')} />
        ) : activeGame === 'tenable' ? (
          <TenableGame players={playersData} onBackToHub={() => handleSelectGame('hub')} />
        ) : activeGame === 'contexto' ? (
          <ContextoGame players={playersData} onBackToHub={() => handleSelectGame('hub')} />
        ) : activeGame === 'careerpath' ? (
          <CareerPathGame players={playersData} onBackToHub={() => handleSelectGame('hub')} />
        ) : activeGame === 'missingxi' ? (
          <MissingXiGame players={playersData} onBackToHub={() => handleSelectGame('hub')} />
        ) : view === 'home' ? (
          <HomePage
            preset={preset}
            onPresetChange={setPreset}
            onSelectMode={handleSelectModeFromHome}
            onBackToHub={() => handleSelectGame('hub')}
          />
        ) : (
          <>
          <div className="mx-auto w-full max-w-4xl py-1 sm:py-2 space-y-3">
            <GridTopBar
              mode={mode}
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
              onBack={handleGoHome}
              onNewBoard={() => {
                if (mode === 'online') {
                  if (onlineState.status !== 'connected') return;
                  if (onlineState.role === 'O') {
                    onlineSessionRef.current?.send({ type: 'GUEST_NEW_BOARD' });
                    return;
                  }
                  const nb = generateBoard(pairIndex, preset);
                  const nc = Array(9).fill(null);
                  setBoard(nb);
                  setCells(nc);
                  setCurrentTurn('X');
                  setGameResult(null);
                  setRevealMode(false);
                  setRevealCellIndex(null);
                  broadcastOnlineState({
                    board: nb,
                    cells: nc,
                    currentTurn: 'X',
                    gameResult: null,
                    scores,
                    preset,
                  });
                  return;
                }
                resetBoard(preset, soloMaxGuesses);
              }}
            />

            {/* Side-by-side PC layout: Controls on left, 3x3 Grid on right */}
            <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
              <div className="space-y-3">
                <GridHeaderCard mode={mode} onModeChange={handleModeChange} preset={preset} />

                {mode === 'online' && (
                  <OnlineLobby
                    onlineState={onlineState}
                    onCreateRoom={handleCreateRoom}
                    onJoinRoom={handleJoinRoom}
                    onLeaveRoom={handleLeaveRoom}
                  />
                )}

                {(mode !== 'online' || onlineState.status === 'connected') && (
                  <ScoreboardBar
                    mode={mode}
                    onlineRole={onlineState.role}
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
                )}

                {/* Toast Notification */}
                {toast && (
                  <div
                    className={`rounded-xl glass-panel border px-3.5 py-2 text-center text-xs font-semibold animate-modal-in ${
                      toast.tone === 'error'
                        ? 'border-red-300/80 dark:border-red-800/80 bg-red-50/90 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                        : 'border-[#D6CEBC] dark:border-white/12 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {toast.message}
                  </div>
                )}

                {/* End-of-Game Summary Banner */}
                {gameResult && (
                  <div className="rounded-xl glass-panel border border-[#E2DFD7] dark:border-white/10 p-3.5 flex flex-col gap-2.5 shadow-sm">
                    <div>
                      <div className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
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

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRevealMode((v) => !v)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                          revealMode
                            ? 'border-slate-900 dark:border-white bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                            : 'border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1E232B]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{revealMode ? 'Hide Reveal' : 'Reveal'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const text = buildGridShareText({
                            cells,
                            mode,
                            gameResult,
                            soloCellsFilled,
                          });
                          const ok = await copyTextToClipboard(text);
                          if (ok) {
                            setGridCopied(true);
                            setTimeout(() => setGridCopied(false), 2000);
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-white/15 bg-[#F6F5F0] dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                        title="Copy result to share"
                      >
                        {gridCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                        <span>{gridCopied ? 'Copied!' : 'Share'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => resetBoard(preset, soloMaxGuesses)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>New Board</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {(mode !== 'online' || onlineState.status === 'connected') && (
                <GameGrid
                  rowCriteria={board.rowCriteria}
                  colCriteria={board.colCriteria}
                  cells={cells}
                  winLine={gameResult?.line}
                  gameOver={Boolean(gameResult)}
                  revealMode={revealMode}
                  shakingCell={shakingCell}
                  disabled={cpuThinking || (mode === 'online' && currentTurn !== onlineState.role)}
                  onCellClick={handleCellClick}
                />
              )}
            </div>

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
          </div>

          </>
        )}
        </div>
      </main>

      <Footer onOpenHelp={() => setHelpOpen(true)} onOpenChangelog={openChangelog} />
        </div>
      </div>

      <HowToPlayModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} activeGame={activeGame} />
      <ChangelogModal isOpen={changelogOpen} onClose={closeChangelog} />
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        activeGame={activeGame}
        onSelectGame={handleSelectGame}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenChangelog={openChangelog}
      />
    </div>
  );
}
