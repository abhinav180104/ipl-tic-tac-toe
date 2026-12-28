import { Grid3X3, LayoutGrid, ListOrdered, Target, Route, ArrowRight } from 'lucide-react';

const HUB_GAMES = [
  {
    id: 'grid',
    title: 'IPL Grid',
    badge: 'Tic-Tac-Toe · 3×3',
    icon: Grid3X3,
    colClass: 'lg:col-span-2',
    railClass: 'from-emerald-400 via-teal-400 to-cyan-400',
    glowHover:
      'hover:border-emerald-400/70 dark:hover:border-emerald-400/50 hover:shadow-[0_14px_32px_-12px_rgba(16,185,129,0.45)]',
    iconWrap:
      'bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border-emerald-400/35 text-emerald-700 dark:text-emerald-300',
    badgeClass:
      'bg-emerald-500/10 border-emerald-400/30 text-emerald-800 dark:text-emerald-300',
    ctaClass: 'text-emerald-700 dark:text-emerald-300',
    description: (
      <>
        Match row &amp; column criteria across <span className="font-semibold text-slate-900 dark:text-white">vs. CPU</span>, <span className="font-semibold text-slate-900 dark:text-white">Online 2P</span>, <span className="font-semibold text-slate-900 dark:text-white">2P Local</span>, and <span className="font-semibold text-slate-900 dark:text-white">Solo Grid</span>.
      </>
    ),
  },
  {
    id: 'bingo',
    title: 'IPL Bingo',
    badge: '4×4 Card Matching',
    icon: LayoutGrid,
    colClass: 'lg:col-span-2',
    railClass: 'from-violet-400 via-purple-400 to-fuchsia-400',
    glowHover:
      'hover:border-violet-400/70 dark:hover:border-violet-400/50 hover:shadow-[0_14px_32px_-12px_rgba(139,92,246,0.48)]',
    iconWrap:
      'bg-gradient-to-br from-violet-500/15 to-fuchsia-500/10 border-violet-400/35 text-violet-700 dark:text-violet-300',
    badgeClass:
      'bg-violet-500/10 border-violet-400/30 text-violet-800 dark:text-violet-300',
    ctaClass: 'text-violet-700 dark:text-violet-300',
    description: (
      <>
        Match randomly drawn cricketers to fill all 16 tiles across <span className="font-semibold text-slate-900 dark:text-white">Easy</span>, <span className="font-semibold text-slate-900 dark:text-white">Medium</span>, and <span className="font-semibold text-slate-900 dark:text-white">Hard</span>.
      </>
    ),
  },
  {
    id: 'tenable',
    title: 'IPL Tenable',
    badge: 'Top-10 · 3 Lives',
    icon: ListOrdered,
    colClass: 'lg:col-span-2',
    railClass: 'from-amber-400 via-orange-400 to-yellow-400',
    glowHover:
      'hover:border-amber-400/70 dark:hover:border-amber-400/50 hover:shadow-[0_14px_32px_-12px_rgba(245,158,11,0.45)]',
    iconWrap:
      'bg-gradient-to-br from-amber-500/15 to-orange-500/10 border-amber-400/35 text-amber-700 dark:text-amber-300',
    badgeClass:
      'bg-amber-500/10 border-amber-400/30 text-amber-800 dark:text-amber-300',
    ctaClass: 'text-amber-700 dark:text-amber-300',
    description: (
      <>
        Name all 10 ranked players across <span className="font-semibold text-slate-900 dark:text-white">45 puzzles</span> covering all-time records, countries &amp; franchises.
      </>
    ),
  },
  {
    id: 'contexto',
    title: 'IPL Contexto',
    badge: 'Similarity · 3 Tiers',
    icon: Target,
    colClass: 'lg:col-span-2 lg:col-start-2',
    railClass: 'from-sky-400 via-cyan-400 to-blue-400',
    glowHover:
      'hover:border-sky-400/70 dark:hover:border-sky-400/50 hover:shadow-[0_14px_32px_-12px_rgba(14,165,233,0.48)]',
    iconWrap:
      'bg-gradient-to-br from-sky-500/15 to-cyan-500/10 border-sky-400/35 text-sky-700 dark:text-sky-300',
    badgeClass:
      'bg-sky-500/10 border-sky-400/30 text-sky-800 dark:text-sky-300',
    ctaClass: 'text-sky-700 dark:text-sky-300',
    description: (
      <>
        Hunt down the secret cricketer (<span className="font-semibold text-slate-900 dark:text-white">#1</span>) using similarity ranks across <span className="font-semibold text-slate-900 dark:text-white">Superstars</span>, <span className="font-semibold text-slate-900 dark:text-white">Stars</span>, and <span className="font-semibold text-slate-900 dark:text-white">Hard</span>.
      </>
    ),
  },
  {
    id: 'careerpath',
    title: 'IPL Career Path',
    badge: 'Timeline · 3 Wickets',
    icon: Route,
    colClass: 'sm:col-span-2 lg:col-span-2',
    railClass: 'from-rose-400 via-pink-400 to-red-400',
    glowHover:
      'hover:border-rose-400/70 dark:hover:border-rose-400/50 hover:shadow-[0_14px_32px_-12px_rgba(244,63,94,0.48)]',
    iconWrap:
      'bg-gradient-to-br from-rose-500/15 to-pink-500/10 border-rose-400/35 text-rose-700 dark:text-rose-300',
    badgeClass:
      'bg-rose-500/10 border-rose-400/30 text-rose-800 dark:text-rose-300',
    ctaClass: 'text-rose-700 dark:text-rose-300',
    description: (
      <>
        Guess the cricketer from their chronological franchise timeline — <span className="font-semibold text-slate-900 dark:text-white">years</span> unlock after Wicket 1, <span className="font-semibold text-slate-900 dark:text-white">Country &amp; Role</span> after Wicket 2.
      </>
    ),
  },
];

export default function GameHub({ onSelectGame }) {
  return (
    <section className="w-full max-w-4xl mx-auto my-auto py-1 sm:py-3 space-y-4">
      {/* Futuristic Cyber-Stadium Hero Banner */}
      <div className="stadium-hero relative overflow-hidden rounded-2xl border border-emerald-400/25 px-5 py-4 sm:px-6 sm:py-5 text-white">
        {/* Neon bottom accent rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 opacity-90" />

        {/* Decorative subtle cricket pitch vector */}
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-6 h-32 w-40 opacity-20 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#6EE7B7" strokeWidth="1.25" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" fillOpacity="0.6" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399] animate-pulse" />
              <span>IPL Cricket Trivia · 5 Modes</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight bg-gradient-to-r from-white via-emerald-100 to-cyan-200 bg-clip-text text-transparent leading-none">
                IPL Games
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/85">
                Five distinct cricket trivia games powered by 2008–2026 IPL data.
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-cyan-100">
            Data updated through IPL 2026
          </span>
        </div>
      </div>

      {/* 3 + 2 Centered Futuristic Glass Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        {HUB_GAMES.map((game) => {
          const Icon = game.icon;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              className={`group glass-panel card-sheen ${game.colClass} ${game.glowHover} flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-white/10 p-4 text-left transition-all duration-200 hover:-translate-y-1.5 active:translate-y-0 cursor-pointer`}
            >
              {/* Luminous gradient top rail */}
              <span
                className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${game.railClass}`}
                aria-hidden="true"
              />

              <div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-inner ${game.iconWrap}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${game.badgeClass}`}
                  >
                    {game.badge}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                  {game.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {game.description}
                </p>
              </div>

              <div
                className={`mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold ${game.ctaClass} group-hover:translate-x-1 transition-transform`}
              >
                <span>Play {game.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
