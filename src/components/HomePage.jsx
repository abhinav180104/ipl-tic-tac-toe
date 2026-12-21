import { Cpu, Wifi, Users, Grid3X3, ArrowRight } from 'lucide-react';

const MODES = [
  {
    id: 'cpu',
    title: 'vs. CPU',
    badge: 'Single Player',
    description: 'Challenge the AI across Easy, Medium, and Hard (Minimax) difficulty tiers.',
    icon: Cpu,
  },
  {
    id: 'online',
    title: 'Online 2P',
    badge: '2 Devices',
    description: 'Create a room or join with a code / invite link to play live across two devices.',
    icon: Wifi,
  },
  {
    id: '2p',
    title: '2P Pass & Play',
    badge: 'Local',
    description: 'Take turns head-to-head on the same device. First to 3-in-a-row wins.',
    icon: Users,
  },
  {
    id: 'solo',
    title: 'Solo Grid',
    badge: '9 or 12 Guesses',
    description: 'Fill all 9 intersecting squares within a limited number of guesses.',
    icon: Grid3X3,
  },
];

export default function HomePage({ preset, onPresetChange, onSelectMode }) {
  return (
    <section className="w-full max-w-2xl mx-auto my-auto py-4 sm:py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white leading-none">
          IPL Tic-Tac-Toe
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          811 cricketers · 15 active &amp; classic franchises · nationalities, stat milestones &amp; IPL awards.
        </p>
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
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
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
        {MODES.map(({ id, title, badge, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelectMode(id)}
            className="group flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] hover:border-slate-900 dark:hover:border-slate-400 p-5 text-left transition cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] text-slate-900 dark:text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="rounded-md bg-[#F6F5F0] dark:bg-[#0F1216] border border-[#E5E3DC] dark:border-[#2A303A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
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

            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-900 dark:text-white group-hover:translate-x-0.5 transition-transform">
              <span>Play {title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
