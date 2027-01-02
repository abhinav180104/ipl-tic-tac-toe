import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Home,
  Grid3X3,
  LayoutGrid,
  ListOrdered,
  Target,
  Route,
  UsersRound,
  Sun,
  Moon,
  HelpCircle,
  History,
  Shuffle,
  Check,
  X,
} from 'lucide-react';
import { APP_VERSION } from '../data/version.js';

const GAME_IDS = ['grid', 'bingo', 'tenable', 'contexto', 'careerpath', 'missingxi'];

export default function CommandPalette({
  isOpen,
  onClose,
  activeGame,
  onSelectGame,
  theme,
  onToggleTheme,
  onOpenHelp,
  onOpenChangelog,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const isDark = theme === 'dark';
    return [
      {
        id: 'hub',
        group: 'Navigate',
        label: 'All Games (Game Hub)',
        keywords: 'home hub start menu',
        icon: Home,
        iconClass: 'text-[#166534] dark:text-emerald-400',
        active: activeGame === 'hub',
        run: () => onSelectGame('hub'),
      },
      {
        id: 'grid',
        group: 'Games',
        label: 'IPL Grid',
        subtitle: '3×3 Tic-Tac-Toe',
        keywords: 'grid tic tac toe cpu online solo',
        icon: Grid3X3,
        iconClass: 'text-[#166534] dark:text-emerald-400',
        active: activeGame === 'grid',
        run: () => onSelectGame('grid'),
      },
      {
        id: 'bingo',
        group: 'Games',
        label: 'IPL Bingo',
        subtitle: '4×4 Card Matching',
        keywords: 'bingo full house deck cards',
        icon: LayoutGrid,
        iconClass: 'text-[#6D28D9] dark:text-violet-400',
        active: activeGame === 'bingo',
        run: () => onSelectGame('bingo'),
      },
      {
        id: 'tenable',
        group: 'Games',
        label: 'IPL Tenable',
        subtitle: 'Top-10 · 3 Wickets',
        keywords: 'tenable top 10 records leaders list',
        icon: ListOrdered,
        iconClass: 'text-[#B45309] dark:text-amber-400',
        active: activeGame === 'tenable',
        run: () => onSelectGame('tenable'),
      },
      {
        id: 'contexto',
        group: 'Games',
        label: 'IPL Contexto',
        subtitle: 'Similarity Hunt',
        keywords: 'contexto contextinho rank similarity',
        icon: Target,
        iconClass: 'text-[#0369A1] dark:text-sky-400',
        active: activeGame === 'contexto',
        run: () => onSelectGame('contexto'),
      },
      {
        id: 'careerpath',
        group: 'Games',
        label: 'IPL Career Path',
        subtitle: 'Franchise Timeline',
        keywords: 'career path timeline franchises',
        icon: Route,
        iconClass: 'text-[#BE123C] dark:text-rose-400',
        active: activeGame === 'careerpath',
        run: () => onSelectGame('careerpath'),
      },
      {
        id: 'missingxi',
        group: 'Games',
        label: 'IPL Missing XI',
        subtitle: 'Iconic XIs · 5 Wickets',
        keywords: 'missing xi finals playoffs lineup squad',
        icon: UsersRound,
        iconClass: 'text-[#4338CA] dark:text-indigo-400',
        active: activeGame === 'missingxi',
        run: () => onSelectGame('missingxi'),
      },
      {
        id: 'random',
        group: 'Actions',
        label: 'Play Random Game',
        subtitle: 'Jump to a surprise mode',
        keywords: 'random shuffle surprise pick game',
        icon: Shuffle,
        iconClass: 'text-[#166534] dark:text-emerald-400',
        active: false,
        run: () => {
          const pool = GAME_IDS.filter((id) => id !== activeGame);
          const chosen = pool[Math.floor(Math.random() * pool.length)] || GAME_IDS[0];
          onSelectGame(chosen);
        },
      },
      {
        id: 'theme',
        group: 'Actions',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: isDark ? 'Warm Pavilion Beige' : 'Floodlit Dark',
        keywords: 'theme dark light mode beige appearance',
        icon: isDark ? Sun : Moon,
        iconClass: isDark ? 'text-amber-400' : 'text-sky-600',
        active: false,
        run: () => onToggleTheme(),
      },
      {
        id: 'changelog',
        group: 'Actions',
        label: `Changelog (v${APP_VERSION})`,
        subtitle: 'Release history & updates',
        keywords: 'changelog version release notes updates history whats new',
        icon: History,
        iconClass: 'text-[#166534] dark:text-emerald-400',
        active: false,
        run: () => onOpenChangelog?.(),
      },
      {
        id: 'help',
        group: 'Actions',
        label: 'How to Play',
        subtitle: 'Rules & keyboard shortcuts',
        keywords: 'help rules instructions guide how to play',
        icon: HelpCircle,
        iconClass: 'text-slate-600 dark:text-slate-300',
        active: false,
        run: () => onOpenHelp(),
      },
    ];
  }, [activeGame, theme, onSelectGame, onToggleTheme, onOpenHelp, onOpenChangelog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.subtitle || ''} ${item.keywords}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 15);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length)
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md glass-panel rounded-2xl border border-[#D6CEBC] dark:border-white/12 shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick Switch"
      >
        <div className="relative flex items-center border-b border-[#E2DAC9] dark:border-white/10 px-3.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a game or action…"
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching games or actions.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#EAE2D1]/90 dark:bg-white/[0.08] text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FBF8F1] dark:bg-white/[0.05] border border-[#E2DAC9] dark:border-white/10 ${item.iconClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-tight truncate">
                      {item.label}
                    </div>
                    {item.subtitle && (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                  {item.active && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#166534]/12 dark:bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-[#166534] dark:text-emerald-300">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                      Current
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between gap-2 px-3.5 py-2 border-t border-[#E2DAC9] dark:border-white/10 bg-[#F4EFE4]/60 dark:bg-black/20 text-[10px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">↑↓</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">↵</kbd>
              Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#FBF8F1] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">ESC</kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
