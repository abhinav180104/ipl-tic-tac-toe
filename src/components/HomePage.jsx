import { Cpu, Wifi, Users, Grid3X3, ArrowRight } from 'lucide-react';

const MODES = [
  {
    id: 'cpu',
    title: 'vs. CPU',
    badge: 'Single Player',
    description: 'Challenge the AI across Easy, Medium, and Hard (Minimax) difficulty tiers.',
    icon: Cpu,
    topBorder: 'border-t-[#166534] dark:border-t-emerald-500',
    iconClass:
      'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300',
    ctaClass: 'text-emerald-800 dark:text-emerald-400',
  },
  {
    id: 'online',
    title: 'Online 2P',
    badge: '2 Devices',
    description: 'Create a room or join with a code / invite link to play live across two devices.',
    icon: Wifi,
    topBorder: 'border-t-[#B91C1C] dark:border-t-red-500',
    iconClass:
      'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300',
    badgeClass:
      'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300',
    ctaClass: 'text-red-700 dark:text-red-400',
  },
  {
    id: '2p',
    title: '2P Pass & Play',
    badge: 'Local',
    description: 'Take turns head-to-head on the same device. First to 3-in-a-row wins.',
    icon: Users,
    topBorder: 'border-t-[#B45309] dark:border-t-amber-500',
    iconClass:
      'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300',
    ctaClass: 'text-amber-800 dark:text-amber-400',
  },
  {
    id: 'solo',
    title: 'Solo Grid',
    badge: '9 or 12 Guesses',
    description: 'Fill all 9 intersecting squares within a limited number of guesses.',
    icon: Grid3X3,
    topBorder: 'border-t-[#1D4ED8] dark:border-t-blue-500',
    iconClass:
      'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300',
    badgeClass:
      'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/50 text-blue-700 dark:text-blue-300',
    ctaClass: 'text-blue-700 dark:text-blue-400',
  },
];

export default function HomePage({ preset, onPresetChange, onSelectMode }) {
  return (
    <section className="w-full max-w-2xl mx-auto my-auto py-3 sm:py-6 space-y-5">
      {/* Cricket Ground Hero Banner */}
      <div
        className="relative overflow-hidden rounded-xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] p-6 sm:p-7 text-white shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 28px, transparent 28px, transparent 56px)',
        }}
      >
        {/* Decorative Cricket Pitch & Boundary Arc */}
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-44 opacity-25 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="92" cy="33" r="1.5" fill="#FFFFFF" />
          <circle cx="95" cy="33" r="1.5" fill="#FFFFFF" />
          <circle cx="98" cy="33" r="1.5" fill="#FFFFFF" />
          <circle cx="92" cy="107" r="1.5" fill="#FFFFFF" />
          <circle cx="95" cy="107" r="1.5" fill="#FFFFFF" />
          <circle cx="98" cy="107" r="1.5" fill="#FFFFFF" />
        </svg>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/25 border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
            <span>IPL Cricket Trivia</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-none">
            IPL Tic-Tac-Toe
          </h1>

          <p className="text-sm text-emerald-100/90 max-w-md leading-relaxed">
            Name a cricketer who matches both the row &amp; column criteria across franchises, nationalities, stats, and IPL awards.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-emerald-100">
            <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1">
              811 Cricketers
            </span>
            <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1">
              15 Franchises
            </span>
            <span className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1">
              2008–Present
            </span>
          </div>
        </div>
      </div>

      {/* Board Mix Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] px-4 py-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Board Mix
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'mixed', label: 'Mixed (Teams + Countries + Stats)' },
            { id: 'all-teams', label: 'All Teams' },
            { id: 'active-teams', label: 'Active Teams' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPresetChange(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                preset === opt.id
                  ? 'bg-[#166534] text-white dark:bg-emerald-600'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2x2 Mode Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {MODES.map(({ id, title, badge, description, icon: Icon, topBorder, iconClass, badgeClass, ctaClass }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelectMode(id)}
            className={`group flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] ${topBorder} bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-5 text-left transition cursor-pointer`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border ${iconClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}>
                  {badge}
                </span>
              </div>

              <h2 className="mt-3.5 font-display text-2xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                {title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {description}
              </p>
            </div>

            <div className={`mt-4 inline-flex items-center gap-1 text-xs font-bold ${ctaClass} group-hover:translate-x-0.5 transition-transform`}>
              <span>Play {title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
