import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  SlidersHorizontal,
  Cpu,
  Wifi,
  Users,
  Grid3X3,
} from 'lucide-react';

const PRESET_SHORT = {
  mixed: 'Mixed',
  'all-teams': 'All Teams',
  'active-teams': 'Active Teams',
};

const MODE_TABS = [
  {
    id: 'cpu',
    label: 'vs. CPU',
    icon: Cpu,
    activeClass: 'bg-[#166534] dark:bg-emerald-600 text-white shadow-xs',
  },
  {
    id: 'online',
    label: 'Online 2P',
    icon: Wifi,
    activeClass: 'bg-[#B91C1C] dark:bg-red-600 text-white shadow-xs',
  },
  {
    id: '2p',
    label: '2P Local',
    icon: Users,
    activeClass: 'bg-[#B45309] dark:bg-amber-600 text-white shadow-xs',
  },
  {
    id: 'solo',
    label: 'Solo Grid',
    icon: Grid3X3,
    activeClass: 'bg-[#1D4ED8] dark:bg-blue-600 text-white shadow-xs',
  },
];

export function GridTopBar({
  mode,
  difficulty,
  onDifficultyChange,
  preset,
  onPresetChange,
  soloMaxGuesses,
  onSoloMaxGuessesChange,
  timerEnabled,
  onToggleTimer,
  onNewBoard,
  onBack,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [settingsOpen]);

  return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'cpu' && (
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] p-0.5">
              {['easy', 'medium', 'hard'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onDifficultyChange(lvl)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          {mode === 'solo' && (
            <div className="inline-flex items-center gap-0.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] p-0.5">
              {[9, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onSoloMaxGuessesChange(n)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    soloMaxGuesses === n
                      ? 'bg-[#1D4ED8] dark:bg-blue-600 text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {n} Guesses
                </button>
              ))}
            </div>
          )}

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] hover:bg-slate-50 dark:hover:bg-[#1E232B] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>{PRESET_SHORT[preset] || 'Mixed'}</span>
              {timerEnabled && (
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="30s timer active" />
              )}
            </button>

            {settingsOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-3.5 shadow-xl space-y-3.5 z-30">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Board Mix
                  </div>
                  <div className="space-y-1">
                    {[
                      { id: 'mixed', label: 'Mixed (Teams + Countries + Stats)' },
                      { id: 'all-teams', label: 'All Teams (Active + Classic)' },
                      { id: 'active-teams', label: 'Active Teams Only' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onPresetChange(opt.id);
                          setSettingsOpen(false);
                        }}
                        className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          preset === opt.id
                            ? 'bg-[#166534] dark:bg-emerald-600 text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E232B]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E5E3DC] dark:border-[#2A303A] flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    30s Turn Timer
                  </span>
                  <button
                    type="button"
                    onClick={onToggleTimer}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition cursor-pointer ${
                      timerEnabled ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    aria-label="Toggle 30s Turn Timer"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        timerEnabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onNewBoard}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>New</span>
          </button>
        </div>
      </div>
  );
}

export function GridHeaderCard({ mode, onModeChange, preset }) {
  return (
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 shadow-sm">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-2 sm:py-3 text-white border-b-2 border-[#C4A26F]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 24px, transparent 24px, transparent 48px)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight leading-none text-white">
                IPL Grid
              </h1>
              <span className="rounded-md bg-white/15 border border-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                {PRESET_SHORT[preset] || 'Mixed'}
              </span>
            </div>
            <p className="mt-1 text-xs text-emerald-100/90 hidden sm:block">
              Name a cricketer who matches both the row &amp; column criteria.
            </p>
          </div>
        </div>

        {/* 2x2 Mode Switcher inside Left Column */}
        <div className="p-2">
          <div className="grid grid-cols-2 gap-1">
            {MODE_TABS.map(({ id, label, icon: Icon, activeClass }) => {
              const isActive = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onModeChange(id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2.5 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? activeClass
                      : 'text-slate-600 dark:text-slate-400 hover:bg-[#EFE9DC] dark:hover:bg-[#0F1216] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
  );
}

export default function HeaderControls(props) {
  return (
    <header className="w-full max-w-4xl mx-auto space-y-3">
      <GridTopBar {...props} />
      <GridHeaderCard mode={props.mode} onModeChange={props.onModeChange} preset={props.preset} />
    </header>
  );
}
