import { useMemo } from 'react';
import { Grid3X3, LayoutGrid, ListOrdered, Target, Route, UsersRound, ArrowRight } from 'lucide-react';
import { loadBingoStats } from '../utils/bingoEngine.js';
import { loadTenableProgress } from '../utils/tenableEngine.js';
import { loadContextoStats } from '../utils/contextoEngine.js';
import { loadCareerPathStats } from '../utils/careerPathEngine.js';
import { loadMissingXiProgress } from '../utils/missingXiEngine.js';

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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(22,101,52,0.12),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(16,185,129,0.18),transparent_60%)]',
    iconClass: 'text-[#166534] dark:text-emerald-400',
    ctaClass: 'text-[#166534] dark:text-emerald-400',
    playChipHover:
      'group-hover:bg-[#166534] dark:group-hover:bg-emerald-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Connect <span className="font-semibold text-slate-900 dark:text-white">row &amp; column clues</span> to claim squares — solo, vs. CPU, or head-to-head online.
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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(109,40,217,0.11),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(139,92,246,0.18),transparent_60%)]',
    iconClass: 'text-[#6D28D9] dark:text-violet-400',
    ctaClass: 'text-[#6D28D9] dark:text-violet-400',
    playChipHover:
      'group-hover:bg-[#6D28D9] dark:group-hover:bg-violet-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Match each drawn cricketer to a fitting square and race to complete a <span className="font-semibold text-slate-900 dark:text-white">16-tile Full House</span>.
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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(180,83,9,0.12),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(245,158,11,0.17),transparent_60%)]',
    iconClass: 'text-[#B45309] dark:text-amber-400',
    ctaClass: 'text-[#B45309] dark:text-amber-400',
    playChipHover:
      'group-hover:bg-[#B45309] dark:group-hover:bg-amber-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Recall all <span className="font-semibold text-slate-900 dark:text-white">10 ranked leaders</span> across IPL records, franchises, and nations before 3 wickets fall.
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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(3,105,161,0.11),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(14,165,233,0.18),transparent_60%)]',
    iconClass: 'text-[#0369A1] dark:text-sky-400',
    ctaClass: 'text-[#0369A1] dark:text-sky-400',
    playChipHover:
      'group-hover:bg-[#0369A1] dark:group-hover:bg-sky-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Track down the mystery cricketer (<span className="font-semibold text-slate-900 dark:text-white">#1</span>) as every guess ranks closer by shared teammates &amp; era.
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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(190,18,60,0.10),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(244,63,94,0.17),transparent_60%)]',
    iconClass: 'text-[#BE123C] dark:text-rose-400',
    ctaClass: 'text-[#BE123C] dark:text-rose-400',
    playChipHover:
      'group-hover:bg-[#BE123C] dark:group-hover:bg-rose-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Identify the player from their chronological <span className="font-semibold text-slate-900 dark:text-white">IPL franchise journey</span>, with clues as wickets fall.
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
    auraClass: 'bg-[radial-gradient(circle_at_90%_12%,rgba(67,56,202,0.11),transparent_60%)] dark:bg-[radial-gradient(circle_at_90%_12%,rgba(99,102,241,0.18),transparent_60%)]',
    iconClass: 'text-[#4338CA] dark:text-indigo-400',
    ctaClass: 'text-[#4338CA] dark:text-indigo-400',
    playChipHover:
      'group-hover:bg-[#4338CA] dark:group-hover:bg-indigo-500 group-hover:text-white group-hover:border-transparent',
    description: (
      <>
        Rebuild the lineups from <span className="font-semibold text-slate-900 dark:text-white">34 iconic IPL Finals</span>, Playoffs &amp; classics using match stat clues.
      </>
    ),
  },
];

export default function GameHub({ onSelectGame }) {
  const progressByGame = useMemo(() => {
    const bingo = loadBingoStats();
    const bingoWins =
      (bingo.easy?.wins || 0) + (bingo.medium?.wins || 0) + (bingo.hard?.wins || 0);

    const tenable = loadTenableProgress();
    const tenableSolved = Object.values(tenable).filter((e) => e?.completed).length;

    const contexto = loadContextoStats();
    const contextoWins = contexto.totalWins || 0;

    const career = loadCareerPathStats();
    const careerSolved = career.totalSolved || 0;

    const missing = loadMissingXiProgress();
    const missingSolved = Object.values(missing).filter((e) => e?.completed).length;

    return {
      bingo: bingoWins > 0 ? `${bingoWins}W` : null,
      tenable: tenableSolved > 0 ? `${tenableSolved}/45` : null,
      contexto: contextoWins > 0 ? `${contextoWins}W` : null,
      careerpath: careerSolved > 0 ? `${careerSolved} solved` : null,
      missingxi: missingSolved > 0 ? `${missingSolved}/34` : null,
    };
  }, []);

  return (
    <section className="w-full max-w-4xl mx-auto my-auto py-1 sm:py-3 space-y-4">
      {/* Open Editorial Masthead */}
      <header className="relative pb-3 sm:pb-4 border-b border-[#CFC5B1] dark:border-white/10">
        <div className="mb-1.5 inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#166534] dark:text-emerald-400">
          <svg
            viewBox="0 0 16 16"
            className="h-3 w-3 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6" />
            <path d="M5.2 3.2c1.8 2.6 1.8 7 0 9.6M10.8 3.2c-1.8 2.6-1.8 7 0 9.6" />
          </svg>
          <span>IPL Cricket Trivia</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-6">
          <div>
            <h1 className="font-display font-semibold tracking-[-0.03em] leading-[0.92] text-[clamp(2.75rem,6.5vw,4.75rem)] text-slate-900 dark:text-white">
              IPL{' '}
              <span className="italic font-medium text-[#166534] dark:text-emerald-400">
                Games
              </span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md">
              Six cricket trivia games — updated through IPL 2026.
            </p>
          </div>

          {/* Hairline Scoreboard Strip */}
          <div className="shrink-0 inline-flex self-start sm:self-auto items-center divide-x divide-[#CFC5B1] dark:divide-white/10 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#CFC5B1]/70 dark:border-white/10">
            <div className="pr-4 sm:px-4 sm:first:pl-0 text-left sm:text-right">
              <div className="font-mono text-lg sm:text-2xl font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
                06
              </div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Modes
              </div>
            </div>
            <div className="px-4 text-left sm:text-right">
              <div className="font-mono text-lg sm:text-2xl font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
                808
              </div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Players
              </div>
            </div>
            <div className="pl-4 sm:pr-0 text-left sm:text-right">
              <div className="font-mono text-lg sm:text-2xl font-semibold leading-none tabular-nums text-slate-900 dark:text-white">
                19
              </div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                Seasons
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3×2 Glass Cards Grid with Bespoke Mini-Previews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {HUB_GAMES.map((game) => {
          const Icon = game.icon;
          const Preview = game.preview;
          const badge = progressByGame[game.id];
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              className={`group glass-panel card-sheen card-elevate ${game.colClass} flex flex-col justify-between rounded-xl border border-[#D6CEBC] dark:border-white/10 hover:border-[#B9AE97] dark:hover:border-white/25 p-3 sm:p-4 text-left cursor-pointer`}
            >
              {/* Solid 3px top accent bar */}
              <span
                className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] z-10 ${game.barClass}`}
                aria-hidden="true"
              />
              {/* Hover ambient corner wash */}
              <span
                className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${game.auraClass}`}
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3 pt-0.5">
                  <div className="flex items-center gap-2">
                    <div
                      className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#EFE9DC] dark:bg-white/[0.06] ring-1 ring-inset ring-black/5 dark:ring-white/10 ${game.iconClass}`}
                    >
                      <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                      {game.num}
                    </span>
                    {badge && (
                      <span className="rounded bg-[#EFE9DC] dark:bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        {badge}
                      </span>
                    )}
                  </div>
                  <div className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
                    <Preview />
                  </div>
                </div>

                <h2 className="mt-2 sm:mt-3 font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {game.title}
                </h2>
                <p className="mt-0.5 sm:mt-1 text-xs text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {game.description}
                </p>
              </div>

              {/* Structured Broadcast Footer Bar */}
              <div className="relative z-10 mt-2.5 pt-2 sm:mt-4 sm:pt-3 border-t border-[#E2DAC9] dark:border-white/10 flex items-center justify-between gap-2">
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
