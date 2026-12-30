import { useState } from 'react';
import { ArrowLeft, Cpu, Wifi, Users, Grid3X3, Play } from 'lucide-react';
import CollapsibleHowToPlay from './CollapsibleHowToPlay.jsx';

const MODES = [
  {
    id: 'cpu',
    title: 'vs. CPU',
    meta: 'Easy / Med / Hard',
    description: 'Play against the AI (Minimax on Hard).',
    icon: Cpu,
    activeClass:
      'border-[#166534] dark:border-emerald-500 border-t-[3px] border-t-[#166534] dark:border-t-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35',
    titleClass: 'text-[#14532D] dark:text-emerald-300',
  },
  {
    id: 'online',
    title: 'Online 2P',
    meta: '2 Devices',
    description: 'Share a room code or invite link.',
    icon: Wifi,
    activeClass:
      'border-[#B91C1C] dark:border-red-500 border-t-[3px] border-t-[#B91C1C] dark:border-t-red-400 bg-red-50/70 dark:bg-red-950/35',
    titleClass: 'text-[#991B1B] dark:text-red-300',
  },
  {
    id: '2p',
    title: '2P Local',
    meta: 'Same Device',
    description: 'Pass & play head-to-head.',
    icon: Users,
    activeClass:
      'border-[#B45309] dark:border-amber-500 border-t-[3px] border-t-[#B45309] dark:border-t-amber-400 bg-amber-50/70 dark:bg-amber-950/35',
    titleClass: 'text-[#92400E] dark:text-amber-300',
  },
  {
    id: 'solo',
    title: 'Solo Grid',
    meta: '9 or 12 Guesses',
    description: 'Fill all 9 squares solo.',
    icon: Grid3X3,
    activeClass:
      'border-[#1D4ED8] dark:border-blue-500 border-t-[3px] border-t-[#1D4ED8] dark:border-t-blue-400 bg-blue-50/70 dark:bg-blue-950/35',
    titleClass: 'text-[#1E40AF] dark:text-blue-300',
  },
];

const PRESET_OPTIONS = [
  {
    id: 'mixed',
    label: 'Mixed',
    description: 'Teams, countries, stats & awards',
  },
  {
    id: 'all-teams',
    label: 'All Teams',
    description: 'All 15 IPL franchises',
  },
  {
    id: 'active-teams',
    label: 'Active Teams',
    description: '10 current IPL franchises',
  },
];

export default function HomePage({ preset, onPresetChange, onSelectMode, onBackToHub }) {
  const [selectedMode, setSelectedMode] = useState('cpu');
  const activeMode = MODES.find((m) => m.id === selectedMode) || MODES[0];

  return (
    <section className="mx-auto w-full max-w-5xl py-1 sm:py-2 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#171B21] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-[#EFE9DC] dark:hover:bg-[#1F252E] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Games
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200/80 dark:border-white/10 bg-[#FBF8F1]/75 dark:bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
          3×3 · 4 MODES
        </span>
      </div>

      {/* Cricket Ground Hero Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-4 py-3 sm:px-6 sm:py-5 text-white border-b-2 border-b-[#C4A26F] shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 28px, transparent 28px, transparent 56px)',
        }}
      >
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-36 opacity-20 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/30 border border-white/15 text-emerald-300">
              <Grid3X3 className="h-3 w-3" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/90">
              3×3 Tic-Tac-Toe
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
            IPL Grid
          </h1>

          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-lg leading-relaxed hidden sm:block">
            Name a cricketer who matches both the row &amp; column criteria across franchises, nationalities, stats, and IPL awards.
          </p>
        </div>
      </div>

      {/* Side-by-side PC layout: Setup Card on left, How to Play on right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 items-start">
      {/* Unified Setup Card */}
      <div className="rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-sm">
        {/* Select Mode */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Select Mode
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMode(m.id)}
                  className={`card-sheen rounded-xl border p-2.5 sm:p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                    isSelected
                      ? m.activeClass
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? m.titleClass : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    <span
                      className={`font-display text-base sm:text-lg font-extrabold uppercase tracking-tight truncate ${
                        isSelected ? m.titleClass : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {m.title}
                    </span>
                  </div>
                  <div className="mt-0.5 sm:mt-1 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    {m.meta}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-snug hidden sm:block">
                    {m.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Select Board Mix */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Select Board Mix
          </h2>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
            {PRESET_OPTIONS.map((opt) => {
              const isSelected = preset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPresetChange(opt.id)}
                  className={`card-sheen rounded-xl border px-2 py-2 sm:px-3.5 sm:py-2.5 text-center sm:text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer ${
                    isSelected
                      ? 'border-[#166534] dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35'
                      : 'border-[#D5CCB8] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/60 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div
                    className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wide whitespace-nowrap ${
                      isSelected
                        ? 'text-[#14532D] dark:text-emerald-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    <span className="sm:hidden">{opt.id === 'active-teams' ? 'Active' : opt.label}</span>
                    <span className="hidden sm:inline">{opt.label}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                    {opt.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Play CTA */}
        <button
          type="button"
          onClick={() => onSelectMode(selectedMode)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#166534] dark:bg-emerald-600 hover:bg-[#14532D] dark:hover:bg-emerald-500 px-4 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current" />
          Play IPL Grid ({activeMode.title})
        </button>
      </div>

      {/* How to Play Card */}
      <CollapsibleHowToPlay title="How to Play">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 text-xs">
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#166534] dark:text-emerald-400">
              1. Match Both Axes
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Name an IPL cricketer who satisfies both the <strong className="text-slate-800 dark:text-slate-200">row and column</strong> criteria.
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#B45309] dark:text-amber-400">
              2. No Repeats
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Use each player once per game. Wrong guesses forfeit your turn (or cost <strong className="text-slate-800 dark:text-slate-200">1 guess</strong> in Solo).
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E4DC] dark:border-[#2A303A] bg-[#FBF8F1] dark:bg-[#0F1216]/70 p-3 space-y-1">
            <div className="font-display text-sm font-extrabold uppercase text-[#0284C7] dark:text-sky-400">
              3. Win &amp; Reveal
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Get <strong className="text-slate-800 dark:text-slate-200">3-in-a-row</strong> (or fill all 9 in Solo), then reveal all valid answers per square.
            </p>
          </div>
        </div>
      </CollapsibleHowToPlay>
      </div>
    </section>
  );
}
