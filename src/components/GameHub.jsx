import { Grid3X3, LayoutGrid, ListOrdered, Target, Route, UsersRound, ArrowRight } from 'lucide-react';

function GridMiniPreview() {
  const diag = new Set([0, 4, 8]);
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
      {Array.from({ length: 9 }).map((_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const isDiag = diag.has(i);
        return (
          <rect
            key={i}
            x={1 + col * 12}
            y={1 + row * 12}
            width="10"
            height="10"
            rx="2"
            strokeWidth="1"
            className={
              isDiag
                ? 'fill-emerald-500/25 dark:fill-emerald-400/25 stroke-emerald-600/60 dark:stroke-emerald-400/60 group-hover:fill-emerald-500/45 transition-colors'
                : 'fill-slate-900/5 dark:fill-white/5 stroke-slate-300/80 dark:stroke-white/10'
            }
          />
        );
      })}
    </svg>
  );
}

function BingoMiniPreview() {
  const stamped = new Set([1, 4, 6, 10, 15]);
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
      {Array.from({ length: 16 }).map((_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const isStamped = stamped.has(i);
        return (
          <rect
            key={i}
            x={1 + col * 9}
            y={1 + row * 9}
            width="7"
            height="7"
            rx="1.25"
            className={
              isStamped
                ? 'fill-violet-500/35 dark:fill-violet-400/35 group-hover:fill-violet-500/60 transition-colors'
                : 'fill-slate-900/10 dark:fill-white/10'
            }
          />
        );
      })}
    </svg>
  );
}

function TenableMiniPreview() {
  const widths = [38, 32, 26, 20, 14];
  return (
    <svg viewBox="0 0 42 32" className="h-8 w-10 shrink-0" aria-hidden="true">
      {widths.map((w, i) => (
        <rect
          key={i}
          x="2"
          y={2 + i * 6}
          width={w}
          height="4"
          rx="1"
          className={
            i < 3
              ? 'fill-amber-500/45 dark:fill-amber-400/45 group-hover:fill-amber-500/70 transition-colors'
              : 'fill-slate-900/10 dark:fill-white/10'
          }
        />
      ))}
    </svg>
  );
}

function ContextoMiniPreview() {
  const bars = [
    { w: 38, cls: 'fill-emerald-500/75 dark:fill-emerald-400/75 group-hover:fill-emerald-500 transition-colors' },
    { w: 28, cls: 'fill-sky-500/65 dark:fill-sky-400/65 group-hover:fill-sky-500 transition-colors' },
    { w: 19, cls: 'fill-amber-500/55 dark:fill-amber-400/55 group-hover:fill-amber-500 transition-colors' },
    { w: 10, cls: 'fill-slate-400/50 dark:fill-slate-500/50' },
  ];
  return (
    <svg viewBox="0 0 42 32" className="h-8 w-10 shrink-0" aria-hidden="true">
      {bars.map((bar, i) => (
        <g key={i}>
          <rect
            x="2"
            y={3 + i * 7}
            width="38"
            height="4"
            rx="1"
            className="fill-slate-900/5 dark:fill-white/5"
          />
          <rect
            x="2"
            y={3 + i * 7}
            width={bar.w}
            height="4"
            rx="1"
            className={bar.cls}
          />
        </g>
      ))}
    </svg>
  );
}

function CareerPathMiniPreview() {
  const nodes = [7, 23, 39];
  return (
    <svg viewBox="0 0 46 28" className="h-7 w-11 shrink-0" aria-hidden="true">
      <line
        x1="7"
        y1="11"
        x2="39"
        y2="11"
        strokeWidth="1.5"
        className="stroke-slate-300 dark:stroke-white/20 group-hover:stroke-rose-400/70 transition-colors"
      />
      {nodes.map((cx, i) => (
        <g key={cx}>
          <rect
            x={cx - 4}
            y="7"
            width="8"
            height="8"
            rx="1.5"
            transform={`rotate(45 ${cx} 11)`}
            strokeWidth="1.25"
            className={
              i === 2
                ? 'fill-rose-500/40 dark:fill-rose-400/40 stroke-rose-600/70 dark:stroke-rose-400/80 group-hover:fill-rose-500/65 transition-colors'
                : 'fill-white dark:fill-[#141922] stroke-rose-400/60 dark:stroke-rose-400/60 group-hover:fill-rose-500/20 transition-colors'
            }
          />
          <rect
            x={cx - 3.5}
            y="21"
            width="7"
            height="2"
            rx="0.5"
            className="fill-slate-300/90 dark:fill-white/15"
          />
        </g>
      ))}
    </svg>
  );
}

function MissingXiMiniPreview() {
  return (
    <svg viewBox="0 0 42 36" className="h-9 w-10 shrink-0" aria-hidden="true">
      {Array.from({ length: 11 }).map((_, i) => {
        const col = i < 6 ? 0 : 1;
        const row = i < 6 ? i : i - 6;
        const isHighlighted = i === 0 || i === 3 || i === 6 || i === 9;
        return (
          <rect
            key={i}
            x={2 + col * 20}
            y={2 + row * 5.5}
            width="17"
            height="3.8"
            rx="1"
            className={
              isHighlighted
                ? 'fill-indigo-500/50 dark:fill-indigo-400/50 group-hover:fill-indigo-500/80 transition-colors'
                : 'fill-slate-900/12 dark:fill-white/12'
            }
          />
        );
      })}
    </svg>
  );
}

const HUB_GAMES = [
  {
    id: 'grid',
    num: '01',
    title: 'IPL Grid',
    meta: 'vs CPU · Online · Solo',
    icon: Grid3X3,
    preview: GridMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#166534] dark:bg-emerald-500',
    iconClass: 'text-[#166534] dark:text-emerald-400',
    ctaClass: 'text-[#166534] dark:text-emerald-400',
    playChipHover:
      'group-hover:bg-[#166534] dark:group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Match row &amp; column criteria across <span className="font-semibold text-slate-900 dark:text-white">vs. CPU</span>, <span className="font-semibold text-slate-900 dark:text-white">Online 2P</span>, <span className="font-semibold text-slate-900 dark:text-white">2P Local</span>, and <span className="font-semibold text-slate-900 dark:text-white">Solo Grid</span>.
      </>
    ),
  },
  {
    id: 'bingo',
    num: '02',
    title: 'IPL Bingo',
    meta: 'Easy · Medium · Hard',
    icon: LayoutGrid,
    preview: BingoMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#6D28D9] dark:bg-violet-500',
    iconClass: 'text-[#6D28D9] dark:text-violet-400',
    ctaClass: 'text-[#6D28D9] dark:text-violet-400',
    playChipHover:
      'group-hover:bg-[#6D28D9] dark:group-hover:bg-violet-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Match randomly drawn cricketers to fill all 16 tiles across <span className="font-semibold text-slate-900 dark:text-white">Easy</span>, <span className="font-semibold text-slate-900 dark:text-white">Medium</span>, and <span className="font-semibold text-slate-900 dark:text-white">Hard</span>.
      </>
    ),
  },
  {
    id: 'tenable',
    num: '03',
    title: 'IPL Tenable',
    meta: '45 Puzzles · 3 Wickets',
    icon: ListOrdered,
    preview: TenableMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#B45309] dark:bg-amber-500',
    iconClass: 'text-[#B45309] dark:text-amber-400',
    ctaClass: 'text-[#B45309] dark:text-amber-400',
    playChipHover:
      'group-hover:bg-[#B45309] dark:group-hover:bg-amber-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Name all 10 ranked players across <span className="font-semibold text-slate-900 dark:text-white">45 puzzles</span> covering all-time records, countries &amp; franchises.
      </>
    ),
  },
  {
    id: 'contexto',
    num: '04',
    title: 'IPL Contexto',
    meta: '3 Tiers · #1–#808',
    icon: Target,
    preview: ContextoMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#0369A1] dark:bg-sky-500',
    iconClass: 'text-[#0369A1] dark:text-sky-400',
    ctaClass: 'text-[#0369A1] dark:text-sky-400',
    playChipHover:
      'group-hover:bg-[#0369A1] dark:group-hover:bg-sky-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Hunt down the secret cricketer (<span className="font-semibold text-slate-900 dark:text-white">#1</span>) using similarity ranks across <span className="font-semibold text-slate-900 dark:text-white">Superstars</span>, <span className="font-semibold text-slate-900 dark:text-white">Stars</span>, and <span className="font-semibold text-slate-900 dark:text-white">Hard</span>.
      </>
    ),
  },
  {
    id: 'careerpath',
    num: '05',
    title: 'IPL Career Path',
    meta: 'Unique Paths · 3 Wickets',
    icon: Route,
    preview: CareerPathMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#BE123C] dark:bg-rose-500',
    iconClass: 'text-[#BE123C] dark:text-rose-400',
    ctaClass: 'text-[#BE123C] dark:text-rose-400',
    playChipHover:
      'group-hover:bg-[#BE123C] dark:group-hover:bg-rose-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Guess the cricketer from their franchise timeline — <span className="font-semibold text-slate-900 dark:text-white">years</span> at Wicket 1, <span className="font-semibold text-slate-900 dark:text-white">Country &amp; Role</span> at Wicket 2.
      </>
    ),
  },
  {
    id: 'missingxi',
    num: '06',
    title: 'IPL Missing XI',
    meta: 'Iconic XIs · 5 Wickets',
    icon: UsersRound,
    preview: MissingXiMiniPreview,
    colClass: 'lg:col-span-2',
    barClass: 'bg-[#4338CA] dark:bg-indigo-500',
    iconClass: 'text-[#4338CA] dark:text-indigo-400',
    ctaClass: 'text-[#4338CA] dark:text-indigo-400',
    playChipHover:
      'group-hover:bg-[#4338CA] dark:group-hover:bg-indigo-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Guess the lineups from 34 iconic IPL matches using batting order, role &amp; match stat clues.
      </>
    ),
  },
];

export default function GameHub({ onSelectGame }) {
  return (
    <section className="w-full max-w-4xl mx-auto my-auto py-1 sm:py-3 space-y-4">
      {/* Broadcast Pavilion Hero Banner */}
      <div className="stadium-hero relative overflow-hidden rounded-xl border border-emerald-950/60 px-4 py-3 sm:px-6 sm:py-5 text-white">
        {/* Decorative subtle cricket pitch vector */}
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-6 h-32 w-40 opacity-15 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#6EE7B7" strokeWidth="1.25" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" fillOpacity="0.6" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 -skew-x-10 bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-950">
                <span className="skew-x-10 inline-flex items-center gap-1">
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <circle cx="8" cy="8" r="6" />
                    <path d="M5.2 3.2c1.8 2.6 1.8 7 0 9.6M10.8 3.2c-1.8 2.6-1.8 7 0 9.6" />
                  </svg>
                  Match Center
                </span>
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-100/80">
                IPL Cricket Trivia
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
                IPL Games
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 hidden sm:block">
                Six distinct cricket trivia games, updated through IPL 2026.
              </p>
            </div>
          </div>

          {/* Recessed LED Scoreboard Module */}
          <div className="w-full sm:w-auto self-start sm:self-center shrink-0 grid grid-cols-3 sm:flex items-center divide-x divide-white/10 rounded-lg bg-black/30 border border-white/10 shadow-inner px-0.5 py-1.5 sm:px-1 sm:py-2">
            <div className="px-2.5 sm:px-3 text-center">
              <div className="font-display text-base sm:text-xl font-bold leading-none tabular-nums text-white">06</div>
              <div className="mt-0.5 sm:mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-200/70">Modes</div>
            </div>
            <div className="px-2.5 sm:px-3 text-center">
              <div className="font-display text-base sm:text-xl font-bold leading-none tabular-nums text-white">808</div>
              <div className="mt-0.5 sm:mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-200/70">Players</div>
            </div>
            <div className="px-2.5 sm:px-3 text-center">
              <div className="font-display text-base sm:text-xl font-bold leading-none tabular-nums text-white">19</div>
              <div className="mt-0.5 sm:mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-200/70">Seasons</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 + 2 Centered Glass Cards Grid with Bespoke Mini-Previews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {HUB_GAMES.map((game) => {
          const Icon = game.icon;
          const Preview = game.preview;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              className={`group glass-panel card-sheen ${game.colClass} flex flex-col justify-between rounded-xl border border-[#D6CEBC] dark:border-white/10 hover:border-[#B9AE97] dark:hover:border-white/25 p-3 sm:p-4 text-left transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg active:translate-y-0 cursor-pointer`}
            >
              {/* Solid 3px top accent bar */}
              <span
                className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] ${game.barClass}`}
                aria-hidden="true"
              />

              <div>
                <div className="flex items-start justify-between gap-3 pt-0.5">
                  <div className="flex items-center gap-2">
                    <div
                      className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#EFE9DC] dark:bg-[#1C2330] ${game.iconClass}`}
                    >
                      <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                      {game.num}
                    </span>
                  </div>
                  <Preview />
                </div>

                <h2 className="mt-2 sm:mt-3 font-display text-lg sm:text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
                  {game.title}
                </h2>
                <p className="mt-0.5 sm:mt-1 text-xs text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {game.description}
                </p>
              </div>

              {/* Structured Broadcast Footer Bar */}
              <div className="mt-2.5 pt-2 sm:mt-4 sm:pt-3 border-t border-[#E2DAC9] dark:border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {game.meta}
                </span>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md border border-[#D6CEBC] dark:border-white/15 bg-[#F4EFE4] dark:bg-white/5 px-2.5 py-1 text-[11px] font-bold transition-colors ${game.ctaClass} ${game.playChipHover}`}
                >
                  <span>Play</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
