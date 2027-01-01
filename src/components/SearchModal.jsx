import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, X } from 'lucide-react';
import CriterionBadge from './CriterionBadge.jsx';
import { searchPlayers } from '../utils/search.js';

export default function SearchModal({
  isOpen,
  rowCriterion,
  colCriterion,
  players,
  usedPlayerIds,
  onSelectPlayer,
  onClose,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => searchPlayers(query, players, 12), [query, players]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  if (!isOpen || !rowCriterion || !colCriterion) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      const chosen = results[activeIndex];
      if (chosen && !usedPlayerIds.has(chosen.id)) {
        onSelectPlayer(chosen.id);
      } else {
        const firstOpen = results.find((r) => !usedPlayerIds.has(r.id));
        if (firstOpen) onSelectPlayer(firstOpen.id);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/45 backdrop-blur-sm p-4 pt-16 sm:pt-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md glass-panel rounded-2xl border border-[#D6CEBC] dark:border-white/12 p-5 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <CriterionBadge criterion={rowCriterion} compact />
            <span className="font-display text-sm font-bold text-slate-400">×</span>
            <CriterionBadge criterion={colCriterion} compact />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#242933] hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search cricketer (e.g. Virat Kohli)..."
            className="w-full rounded-xl border border-[#D5CCB8] dark:border-white/12 bg-[#EFE9DC]/90 dark:bg-[#0B111E] pl-10 pr-8 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#166534] dark:focus:border-emerald-400 focus:ring-2 focus:ring-[#166534]/15 dark:focus:ring-emerald-400/15 focus:outline-none transition"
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
        </div>

        <div className="mt-3 max-h-64 overflow-y-auto divide-y divide-[#F0EFEA] dark:divide-[#242933]">
          {results.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching cricketers found.
            </p>
          ) : (
            results.map((item, idx) => {
              const isUsed = usedPlayerIds.has(item.id);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isUsed}
                  onClick={() => onSelectPlayer(item.id)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-sm transition ${
                    isUsed
                      ? 'opacity-40 cursor-not-allowed text-slate-400'
                      : isActive
                      ? 'bg-slate-100 dark:bg-[#242933] text-slate-900 dark:text-white cursor-pointer'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1E232B] cursor-pointer'
                  }`}
                >
                  <span className="font-medium">{item.name}</span>
                  {isUsed && (
                    <span className="rounded bg-slate-200 dark:bg-[#2A303A] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                      Used
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#E2DAC9] dark:border-white/10 text-[10px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#EFE9DC] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">↑↓</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#EFE9DC] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">↵</kbd>
              Select
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#D5CCB8] dark:border-white/15 bg-[#EFE9DC] dark:bg-white/5 px-1 py-0.5 font-mono text-[9px]">ESC</kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
